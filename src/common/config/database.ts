import { PrismaClient } from '@prisma/client';
import { RedisHelper } from '../utils/redis-helper';

// 数据库连接配置
const DB_CONFIG = {
  host: 'localhost',
  port: 3306,
  user: 'elysia',
  password: 'elysia',
  database: 'elysia'
};

// Redis配置
const REDIS_CONFIG = {
  enabled: process.env.REDIS_ENABLED !== 'false', // 默认启用，除非明确设置为false
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || ''
};

// 创建Prisma客户端实例
let prismaInstance: PrismaClient | undefined;

export const getPrisma = (): PrismaClient => {
  if (!prismaInstance) {
    // 如果环境变量中没有DATABASE_URL，则构造它
    if (!process.env.DATABASE_URL) {
      process.env.DATABASE_URL = `mysql://${DB_CONFIG.user}:${DB_CONFIG.password}@${DB_CONFIG.host}:${DB_CONFIG.port}/${DB_CONFIG.database}`;
    }
    
    prismaInstance = new PrismaClient({
      errorFormat: 'minimal',
      log: ['error', 'warn'],
    });
  }
  return prismaInstance;
};

export const prisma = getPrisma();

// 创建Redis辅助类实例
const redisUrl = REDIS_CONFIG.password 
  ? `redis://:${REDIS_CONFIG.password}@${REDIS_CONFIG.host}:${REDIS_CONFIG.port}` 
  : `redis://${REDIS_CONFIG.host}:${REDIS_CONFIG.port}`;

export const redisHelper = new RedisHelper({
  url: redisUrl,
  enabled: REDIS_CONFIG.enabled,
  onError: (err) => {
    console.error('Redis错误:', err.message);
  },
  onConnect: () => {
    console.log('Redis连接已建立');
  },
  onReady: () => {
    console.log('Redis客户端已就绪');
  }
});

// 导出Redis客户端接口
export const redisClient = {
  set: async (key: string, value: string, options?: { EX?: number }) => {
    return await redisHelper.set(key, value, options);
  },
  get: async (key: string) => {
    return await redisHelper.get(key);
  },
  del: async (key: string) => {
    return await redisHelper.del(key);
  },
  expire: async (key: string, seconds: number) => {
    return await redisHelper.expire(key, seconds);
  },
  isReady: true // 始终返回true，内部会处理连接问题
};

// 初始化Redis连接
export const initRedis = async () => {
  try {
    // 如果Redis未启用，直接返回成功
    if (!REDIS_CONFIG.enabled) {
      console.log('Redis is disabled, skipping connection');
      return true;
    }
    
    // 使用增强后的redisHelper尝试连接，带重试
    let attempts = 0;
    const maxAttempts = 3;
    let connected = false;
    
    while (attempts < maxAttempts && !connected) {
      try {
        connected = await redisHelper.connect();
        if (connected) {
          console.log('Redis connection established successfully');
          break;
        }
        
        attempts++;
        if (attempts < maxAttempts) {
          console.warn(`Redis connection attempt ${attempts}/${maxAttempts} failed, retrying in 2 seconds...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      } catch (connectionError) {
        attempts++;
        console.error('Redis connection attempt failed:', 
          connectionError instanceof Error ? connectionError.message : String(connectionError));
        
        if (attempts < maxAttempts) {
          console.warn(`Retrying connection (${attempts}/${maxAttempts}) in 2 seconds...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
    
    if (!connected) {
      console.warn('All Redis connection attempts failed. Application will continue without Redis.');
      console.warn('Some features like token blacklist and captcha may not work properly.');
    }
    
    return true; // 即使Redis连接失败，应用也可以继续运行
  } catch (error) {
    console.error('Redis initialization error:', error instanceof Error ? error.message : String(error));
    console.warn('Continuing without Redis, token blacklist and captcha may not work properly');
    return true; // 返回true，允许应用继续运行
  }
};

// 数据库连接初始化
export const initDatabase = async () => {
  try {
    // 测试Prisma连接
    try {
      await prisma.$connect();
      console.log('MySQL database connection established');
    } catch (dbError) {
      console.error('MySQL connection failed:', dbError);
      return false;
    }
    
    // 尝试Redis连接，但如果失败不阻止应用启动
    try {
      await initRedis();
    } catch (redisError) {
      console.warn('Redis connection failed, but application will continue:', redisError);
    }
    
    return true;
  } catch (error) {
    console.error('Database initialization failed:', error);
    return false;
  }
};

// 关闭数据库连接
export const closeDatabase = async () => {
  try {
    // 关闭Prisma连接
    if (prismaInstance) {
      await prismaInstance.$disconnect();
      console.log('MySQL connection closed');
    }
    
    // 关闭Redis连接
    if (REDIS_CONFIG.enabled) {
      await redisHelper.disconnect();
      console.log('Redis connection closed');
    }
    
    console.log('All database connections closed successfully');
  } catch (error) {
    console.error('Error closing database connections:', error instanceof Error ? error.message : String(error));
  }
};