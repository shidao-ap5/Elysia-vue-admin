/**
 * 缓存和Redis相关配置
 */

// Redis配置
export const redisConfig = {
  // 是否启用Redis
  enabled: process.env.REDIS_ENABLED === 'true',
  // 连接配置
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || '',
    // 重连配置
    maxRetries: 3,
    retryDelay: 1000, // ms
  },
  // 超时设置(ms)
  commandTimeout: 5000,
  // 默认过期时间(秒)
  defaultExpiry: 3600, // 1小时
};

// 内存缓存配置(当Redis不可用时使用)
export const memoryCacheConfig = {
  // 最大缓存项数量
  maxItems: 1000,
  // 默认过期时间(毫秒)
  defaultExpiry: 3600 * 1000, // 1小时
  // 清理间隔(毫秒)
  cleanupInterval: 300 * 1000, // 5分钟
};

// 缓存键前缀
export const cacheKeys = {
  // 用户相关
  user: {
    profile: 'user:profile:',
    permissions: 'user:permissions:',
    sessions: 'user:sessions:',
  },
  // 管理员相关
  admin: {
    profile: 'admin:profile:',
    permissions: 'admin:permissions:',
    sessions: 'admin:sessions:',
  },
  // 系统相关
  system: {
    config: 'system:config:',
    dictionaries: 'system:dict:',
  },
  // API请求速率限制
  rateLimit: 'rate-limit:',
  // 临时数据
  temp: 'temp:',
};