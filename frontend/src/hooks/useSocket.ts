import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import { useAuth } from "./useAuth";

export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const { isAuthenticated, user } = useAuth();

  const initializeSocket = () => {
    if (!isAuthenticated || !user || socketRef.current) {
      return;
    }

    const token = localStorage.getItem("accessToken");
    if (!token) {
      return;
    }

    // Skip Socket.IO connection if using mock token (starts with 'mock_')
    if (token.startsWith("mock_")) {
      return;
    }

    socketRef.current = io("http://localhost:5000", {
      auth: {
        token,
      },
      transports: ["websocket", "polling"],
    });

    // Connection event handlers
    socketRef.current.on("connect", () => {
      console.log("Socket connected:", socketRef.current?.id);
    });

    socketRef.current.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    socketRef.current.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });

    // Appointment events
    socketRef.current.on("appointment:new", (data) => {
      console.log("New appointment:", data);
      // Handle new appointment notification
    });

    socketRef.current.on("appointment:cancelled", (data) => {
      console.log("Appointment cancelled:", data);
      // Handle appointment cancellation notification
    });

    // Video call events
    socketRef.current.on("video:incoming", (data) => {
      console.log("Incoming video call:", data);
      // Handle incoming video call
    });

    socketRef.current.on("video:joined", (data) => {
      console.log("User joined video call:", data);
      // Handle user joined video call
    });

    socketRef.current.on("video:ended", (data) => {
      console.log("Video call ended:", data);
      // Handle video call ended
    });

    // Chat events
    socketRef.current.on("chat:message", (data) => {
      console.log("New chat message:", data);
      // Handle new chat message
    });

    socketRef.current.on("chat:typing", (data) => {
      console.log("User typing:", data);
      // Handle typing indicator
    });

    // Notification events
    socketRef.current.on("notification:new", (data) => {
      console.log("New notification:", data);
      // Handle new notification
    });

    // Presence events
    socketRef.current.on("presence:updated", (data) => {
      console.log("Presence updated:", data);
      // Handle presence update
    });
  };

  const disconnectSocket = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  };

  // Initialize socket when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      initializeSocket();
    } else {
      disconnectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, user]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  const emit = (event: string, data: any) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  };

  const on = (event: string, callback: (data: any) => void) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback);
    }
  };

  const off = (event: string, callback?: (data: any) => void) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
    }
  };

  return {
    socket: socketRef.current,
    emit,
    on,
    off,
    initializeSocket,
    disconnectSocket,
    isConnected: socketRef.current?.connected || false,
  };
};
