import Redis from "ioredis";
import { logger } from "../utils/logger";

let redisClient: Redis;

const connectRedis = (): void => {
  try {
    // Check if Redis is enabled
    if (process.env.REDIS_ENABLED === "false") {
      logger.info("Redis is disabled, using in-memory cache");
      return;
    }

    redisClient = new Redis({
      host: process.env.REDIS_HOST || "localhost",
      port: parseInt(process.env.REDIS_PORT || "6379"),
      password: process.env.REDIS_PASSWORD || undefined,
      enableReadyCheck: false,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      connectTimeout: 10000,
      commandTimeout: 5000,
    });

    redisClient.on("connect", () => {
      logger.info("Redis client connected");
    });

    redisClient.on("ready", () => {
      logger.info("Redis client ready");
    });

    redisClient.on("error", (err) => {
      logger.warn(
        "Redis client error (continuing without Redis):",
        err.message
      );
      // Don't crash the app if Redis is not available
    });

    redisClient.on("close", () => {
      logger.warn("Redis client connection closed");
    });

    redisClient.on("reconnecting", () => {
      logger.info("Redis client reconnecting");
    });
  } catch (error) {
    logger.warn("Redis connection failed (continuing without Redis):", error);
  }
};

const getRedisClient = (): Redis => {
  if (!redisClient) {
    throw new Error("Redis client not initialized");
  }
  return redisClient;
};

// In-memory cache fallback
const memoryCache = new Map<string, { value: string; expires?: number }>();

// Cache utility functions
const cache = {
  async get(key: string): Promise<string | null> {
    try {
      if (!redisClient) {
        // Use in-memory cache
        const item = memoryCache.get(key);
        if (item) {
          if (item.expires && Date.now() > item.expires) {
            memoryCache.delete(key);
            return null;
          }
          return item.value;
        }
        return null;
      }
      return await redisClient.get(key);
    } catch (error) {
      logger.warn("Cache GET error (using fallback):", error);
      // Fallback to memory cache
      const item = memoryCache.get(key);
      if (item) {
        if (item.expires && Date.now() > item.expires) {
          memoryCache.delete(key);
          return null;
        }
        return item.value;
      }
      return null;
    }
  },

  async set(key: string, value: string, ttl?: number): Promise<boolean> {
    try {
      if (!redisClient) {
        // Use in-memory cache
        const expires = ttl ? Date.now() + ttl * 1000 : undefined;
        memoryCache.set(key, { value, expires });
        return true;
      }

      if (ttl) {
        await redisClient.setex(key, ttl, value);
      } else {
        await redisClient.set(key, value);
      }
      return true;
    } catch (error) {
      logger.warn("Cache SET error (using fallback):", error);
      // Fallback to memory cache
      const expires = ttl ? Date.now() + ttl * 1000 : undefined;
      memoryCache.set(key, { value, expires });
      return true;
    }
  },

  async del(key: string): Promise<boolean> {
    try {
      if (!redisClient) {
        memoryCache.delete(key);
        return true;
      }
      await redisClient.del(key);
      return true;
    } catch (error) {
      logger.warn("Cache DEL error (using fallback):", error);
      memoryCache.delete(key);
      return true;
    }
  },

  async exists(key: string): Promise<boolean> {
    try {
      if (!redisClient) {
        const item = memoryCache.get(key);
        if (item) {
          if (item.expires && Date.now() > item.expires) {
            memoryCache.delete(key);
            return false;
          }
          return true;
        }
        return false;
      }
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      logger.warn("Cache EXISTS error (using fallback):", error);
      const item = memoryCache.get(key);
      if (item) {
        if (item.expires && Date.now() > item.expires) {
          memoryCache.delete(key);
          return false;
        }
        return true;
      }
      return false;
    }
  },

  async expire(key: string, ttl: number): Promise<boolean> {
    try {
      if (!redisClient) {
        const item = memoryCache.get(key);
        if (item) {
          item.expires = Date.now() + ttl * 1000;
          memoryCache.set(key, item);
        }
        return true;
      }
      await redisClient.expire(key, ttl);
      return true;
    } catch (error) {
      logger.warn("Cache EXPIRE error (using fallback):", error);
      const item = memoryCache.get(key);
      if (item) {
        item.expires = Date.now() + ttl * 1000;
        memoryCache.set(key, item);
      }
      return true;
    }
  },

  async keys(pattern: string): Promise<string[]> {
    try {
      if (!redisClient) {
        const keys = Array.from(memoryCache.keys());
        if (pattern === "*") return keys;
        const regex = new RegExp(pattern.replace(/\*/g, ".*"));
        return keys.filter((key) => regex.test(key));
      }
      return await redisClient.keys(pattern);
    } catch (error) {
      logger.warn("Cache KEYS error (using fallback):", error);
      const keys = Array.from(memoryCache.keys());
      if (pattern === "*") return keys;
      const regex = new RegExp(pattern.replace(/\*/g, ".*"));
      return keys.filter((key) => regex.test(key));
    }
  },

  async flushall(): Promise<boolean> {
    try {
      if (!redisClient) {
        memoryCache.clear();
        return true;
      }
      await redisClient.flushall();
      return true;
    } catch (error) {
      logger.warn("Cache FLUSHALL error (using fallback):", error);
      memoryCache.clear();
      return true;
    }
  },
};

export { connectRedis, getRedisClient, cache };
