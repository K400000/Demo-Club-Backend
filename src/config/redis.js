import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const redisClient = createClient({
  url: redisUrl,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 3) {
        return false;
      }
      return Math.min(retries * 200, 1000);
    },
  },
});

redisClient.on('connect', () => {
  console.log('Redis connected');
});

redisClient.on('error', (err) => {
  console.error('Redis error:', err.message);
});

export const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
  } catch (err) {
    console.warn('Redis unavailable, running without cache:', err.message);
  }
};

export const getCache = async (key) => {
  try {
    if (!redisClient.isOpen) return null;
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Redis getCache error:', err.message);
    return null;
  }
};

export const setCache = async (key, value, ttlSeconds = 60) => {
  try {
    if (!redisClient.isOpen) return;
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (err) {
    console.error('Redis setCache error:', err.message);
  }
};

export const deleteCache = async (...keys) => {
  try {
    if (!redisClient.isOpen || keys.length === 0) return;
    await redisClient.del(keys);
  } catch (err) {
    console.error('Redis deleteCache error:', err.message);
  }
};

export const deleteCacheByPattern = async (pattern) => {
  try {
    if (!redisClient.isOpen) return;
    const keys = [];
    for await (const key of redisClient.scanIterator({ MATCH: pattern, COUNT: 100 })) {
      if (Array.isArray(key)) {
        keys.push(...key);
      } else {
        keys.push(key);
      }
    }
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (err) {
    console.error('Redis deleteCacheByPattern error:', err.message);
  }
};

export default redisClient;