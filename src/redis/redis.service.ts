import Redis from "ioredis";


export const redisClient = new Redis();


export class RedisService {

// Hàm lấy dữ liệu cache
static async  getCache<T>(key: string): Promise<T | null> {
    const data = await redisClient.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

// Hàm lưu cache
static async  setCache<T>(key: string, value: T, ttlSeconds = 60) {
  await redisClient.set(key, JSON.stringify(value), "EX", ttlSeconds);
}

// Hàm xóa cache
static async  deleteCache(key: string) {
  await redisClient.del(key);
}
}


