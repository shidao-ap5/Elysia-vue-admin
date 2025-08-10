import { PrismaClient } from '@prisma/client';
import { createClient } from 'redis';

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
  enabled: false, // 默认禁用Redis，避免无Redis环境下的错误
  host: 'localhost',
  port: 6379,
  password: ''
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

// 创建Redis客户端实例
let redisClientInstance: any;

export const getRedisClient = () => {
  // 如果Redis未启用，返回模拟客户端
  if (!REDIS_CONFIG.enabled && !(process.env.REDIS_ENABLED === 'true')) {
    return {
      isReady: false,
      isOpen: false,
      connect: async () => console.log('Redis is disabled'),
      disconnect: async () => {},
      set: async () => {},
      get: async () => null,
      expire: async () => {},
      on: () => {}
    };
  }
  
  if (!redisClientInstance) {
    try {
      const redisHost = process.env.REDIS_HOST || REDIS_CONFIG.host;
      const redisPort = parseInt(process.env.REDIS_PORT || REDIS_CONFIG.port.toString());
      const redisPassword = process.env.REDIS_PASSWORD || REDIS_CONFIG.password;

      const url = redisPassword 
        ? `redis://:${redisPassword}@${redisHost}:${redisPort}` 
        : `redis://${redisHost}:${redisPort}`;

      redisClientInstance = createClient({
        url: url,
        socket: {
          reconnectStrategy: (retries) => {
            // 重试策略：最多尝试3次，每次间隔1秒
            if (retries > 3) {
              console.warn('Redis连接失败，将使用模拟客户端');
              return false;
            }
            return 1000;
          }
        }
      });

      // 设置错误处理
      redisClientInstance.on('error', (err: Error) => {
        console.error('Redis Error:', err);
      });
    } catch (error) {
      console.error('Failed to create Redis client:', error);
      // 返回模拟客户端，避免应用崩溃
      return {
        isReady: false,
        isOpen: false,
        connect: async () => console.log('Using mock Redis client'),
        disconnect: async () => {},
        set: async () => {},
        get: async () => null,
        expire: async () => {},
        on: () => {}
      };
    }
  }
  
  return redisClientInstance;
};

export const redisClient = getRedisClient();

// 初始化Redis连接
export const initRedis = async () => {
  try {
    // 如果Redis未启用，直接返回成功
    if (!REDIS_CONFIG.enabled && !(process.env.REDIS_ENABLED === 'true')) {
      console.log('Redis is disabled, skipping connection');
      return true;
    }
    
    // 只在Redis客户端存在且未连接时连接
    if (redisClient && !redisClient.isReady && redisClient.connect) {
      await redisClient.connect();
      console.log('Redis connection established');
    }
    return true;
  } catch (error) {
    console.error('Redis connection failed:', error);
    console.warn('Continuing without Redis, token blacklist will not work');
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
    if (prismaInstance) {
      await prismaInstance.$disconnect();
    }
    
    if (redisClientInstance && redisClientInstance.isReady && redisClientInstance.disconnect) {
      await redisClientInstance.disconnect();
    }
    
    console.log('Database connections closed');
  } catch (error) {
    console.error('Error closing database connections:', error);
  }
};