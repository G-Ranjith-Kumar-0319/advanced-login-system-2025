import { Server as SocketIOServer, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { logger } from "../utils/logger";
import { cache } from "../config/redis";

interface AuthenticatedSocket extends Socket {
  user?: any;
}

interface SocketData {
  userId: string;
  role: string;
  room: string;
}

// Socket authentication middleware
const authenticateSocket = async (
  socket: AuthenticatedSocket,
  next: Function
) => {
  try {
    const token =
      socket.handshake.auth.token ||
      socket.handshake.headers.authorization?.split(" ")[1];

    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const user = await User.findById(decoded.id).select(
      "-password -refreshTokens"
    );

    if (!user || !user.isActive) {
      return next(new Error("Authentication error: Invalid user"));
    }

    socket.user = user;
    next();
  } catch (error) {
    logger.error("Socket authentication error:", error);
    next(new Error("Authentication error: Invalid token"));
  }
};

// Initialize Socket.IO
export const initializeSocket = (io: SocketIOServer): void => {
  // Apply authentication middleware
  io.use(authenticateSocket);

  io.on("connection", (socket: AuthenticatedSocket) => {
    const userId = socket.user._id.toString();
    const userRole = socket.user.role;

    logger.info(`User ${userId} (${userRole}) connected via socket`);

    // Join user to their personal room
    socket.join(`user:${userId}`);

    // Join role-based rooms
    socket.join(`role:${userRole}`);

    // Join admin room if user is admin
    if (["admin", "super_admin"].includes(userRole)) {
      socket.join("admin");
    }

    // Store user connection in Redis
    cache.set(`socket:${userId}`, socket.id, 24 * 60 * 60); // 24 hours

    // Handle appointment booking
    socket.on("appointment:book", async (data) => {
      try {
        const { doctorId, appointmentDate, appointmentTime, consultationType } =
          data;

        // Emit to doctor
        socket.to(`user:${doctorId}`).emit("appointment:new", {
          patientId: userId,
          patientName: socket.user.firstName + " " + socket.user.lastName,
          appointmentDate,
          appointmentTime,
          consultationType,
          timestamp: new Date(),
        });

        // Emit to admin
        socket.to("admin").emit("appointment:new", {
          patientId: userId,
          doctorId,
          appointmentDate,
          appointmentTime,
          consultationType,
          timestamp: new Date(),
        });

        socket.emit("appointment:booked", { success: true });
      } catch (error) {
        logger.error("Appointment booking error:", error);
        socket.emit("appointment:error", {
          message: "Failed to book appointment",
        });
      }
    });

    // Handle appointment cancellation
    socket.on("appointment:cancel", async (data) => {
      try {
        const { appointmentId, doctorId, reason } = data;

        // Emit to doctor
        socket.to(`user:${doctorId}`).emit("appointment:cancelled", {
          appointmentId,
          patientId: userId,
          reason,
          timestamp: new Date(),
        });

        // Emit to admin
        socket.to("admin").emit("appointment:cancelled", {
          appointmentId,
          patientId: userId,
          doctorId,
          reason,
          timestamp: new Date(),
        });

        socket.emit("appointment:cancelled", { success: true });
      } catch (error) {
        logger.error("Appointment cancellation error:", error);
        socket.emit("appointment:error", {
          message: "Failed to cancel appointment",
        });
      }
    });

    // Handle video call start
    socket.on("video:start", async (data) => {
      try {
        const { appointmentId, doctorId, patientId } = data;

        // Join video room
        const roomId = `video:${appointmentId}`;
        socket.join(roomId);

        // Notify other participants
        socket.to(roomId).emit("video:joined", {
          userId,
          userName: socket.user.firstName + " " + socket.user.lastName,
          timestamp: new Date(),
        });

        // Emit to specific user if they're not in the room
        if (userId === patientId) {
          socket.to(`user:${doctorId}`).emit("video:incoming", {
            appointmentId,
            patientId,
            patientName: socket.user.firstName + " " + socket.user.lastName,
          });
        } else if (userId === doctorId) {
          socket.to(`user:${patientId}`).emit("video:incoming", {
            appointmentId,
            doctorId,
            doctorName: socket.user.firstName + " " + socket.user.lastName,
          });
        }
      } catch (error) {
        logger.error("Video call start error:", error);
        socket.emit("video:error", { message: "Failed to start video call" });
      }
    });

    // Handle video call end
    socket.on("video:end", async (data) => {
      try {
        const { appointmentId } = data;
        const roomId = `video:${appointmentId}`;

        // Leave video room
        socket.leave(roomId);

        // Notify other participants
        socket.to(roomId).emit("video:ended", {
          userId,
          timestamp: new Date(),
        });
      } catch (error) {
        logger.error("Video call end error:", error);
      }
    });

    // Handle chat messages
    socket.on("chat:message", async (data) => {
      try {
        const { appointmentId, message, type = "text" } = data;
        const roomId = `chat:${appointmentId}`;

        // Join chat room
        socket.join(roomId);

        // Broadcast message to room
        socket.to(roomId).emit("chat:message", {
          userId,
          userName: socket.user.firstName + " " + socket.user.lastName,
          message,
          type,
          timestamp: new Date(),
        });
      } catch (error) {
        logger.error("Chat message error:", error);
        socket.emit("chat:error", { message: "Failed to send message" });
      }
    });

    // Handle typing indicators
    socket.on("chat:typing", (data) => {
      const { appointmentId, isTyping } = data;
      const roomId = `chat:${appointmentId}`;

      socket.to(roomId).emit("chat:typing", {
        userId,
        userName: socket.user.firstName + " " + socket.user.lastName,
        isTyping,
        timestamp: new Date(),
      });
    });

    // Handle notification preferences
    socket.on("notification:subscribe", (data) => {
      const { type } = data;
      socket.join(`notification:${type}:${userId}`);
    });

    socket.on("notification:unsubscribe", (data) => {
      const { type } = data;
      socket.leave(`notification:${type}:${userId}`);
    });

    // Handle presence updates
    socket.on("presence:update", (data) => {
      const { status } = data; // online, away, busy, offline

      // Update user presence in Redis
      cache.set(`presence:${userId}`, status, 60 * 60); // 1 hour

      // Broadcast to relevant rooms
      socket.to(`role:${userRole}`).emit("presence:updated", {
        userId,
        userName: socket.user.firstName + " " + socket.user.lastName,
        status,
        timestamp: new Date(),
      });
    });

    // Handle disconnect
    socket.on("disconnect", async () => {
      logger.info(`User ${userId} disconnected from socket`);

      // Remove user connection from Redis
      await cache.del(`socket:${userId}`);

      // Update presence to offline
      await cache.set(`presence:${userId}`, "offline", 60 * 60);

      // Notify relevant users
      socket.to(`role:${userRole}`).emit("presence:updated", {
        userId,
        userName: socket.user.firstName + " " + socket.user.lastName,
        status: "offline",
        timestamp: new Date(),
      });
    });

    // Handle errors
    socket.on("error", (error) => {
      logger.error(`Socket error for user ${userId}:`, error);
    });
  });

  // Broadcast functions for server-side events
  // Note: These would need to be added to the SocketIO Server type definition
  // For now, we'll use the helper functions below instead
};

// Helper function to send notification to user
export const sendNotificationToUser = async (
  io: SocketIOServer,
  userId: string,
  notification: any
) => {
  try {
    const socketId = await cache.get(`socket:${userId}`);
    if (socketId) {
      io.to(socketId).emit("notification:new", notification);
    }
  } catch (error) {
    logger.error("Failed to send notification to user:", error);
  }
};

// Helper function to broadcast to all online users
export const broadcastToAll = (
  io: SocketIOServer,
  event: string,
  data: any
) => {
  io.emit(event, data);
};

// Helper function to get online users count
export const getOnlineUsersCount = async (): Promise<number> => {
  try {
    const keys = await cache.keys("socket:*");
    return keys.length;
  } catch (error) {
    logger.error("Failed to get online users count:", error);
    return 0;
  }
};

// Helper function to check if user is online
export const isUserOnline = async (userId: string): Promise<boolean> => {
  try {
    const socketId = await cache.get(`socket:${userId}`);
    return !!socketId;
  } catch (error) {
    logger.error("Failed to check user online status:", error);
    return false;
  }
};
