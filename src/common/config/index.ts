/**
 * 配置文件统一导出
 * 集中管理所有配置项
 */

// 数据库配置
export * from './database';

// JWT配置
export * from './jwt';

// 缓存配置
export * from './cache';

// 日志配置
export * from './logger';

// 应用基本信息
export const appInfo = {
  name: 'Elysia-vue-admin',
  version: '1.0.0',
  description: '基于Elysia.js的后台管理系统',
};

// 服务器配置
export const serverConfig = {
  port: parseInt(process.env.PORT || '3001'), // 使用3001端口避免冲突
  hostname: process.env.HOST || 'localhost',
  environment: process.env.NODE_ENV || 'development',
};

// CORS配置
export const corsConfig = {
  origin: ['*'], // 允许所有来源，生产环境应改为特定域名
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

// Swagger文档配置
export const swaggerConfig = {
  path: '/swagger',
  documentation: {
    info: {
      title: `${appInfo.name} API Documentation`,
      version: appInfo.version,
      description: appInfo.description,
    },
    tags: [
      { name: 'Admin', description: '管理员接口' },
      { name: 'User', description: '用户接口' },
      { name: 'System', description: '系统接口' },
    ],
  },
};

// 安全配置
export const securityConfig = {
  // 密码强度规则
  password: {
    minLength: 6,
    maxLength: 32,
    requireUppercase: false,
    requireLowercase: false,
    requireNumbers: false,
    requireSpecialChars: false,
  },
  
  // 验证码配置
  captcha: {
    enabled: process.env.CAPTCHA_ENABLED === 'true',
    expiry: 60, // 验证码有效期(秒)
    redisKeyPrefix: 'captcha:',
  },
  
  // 文件上传配置
  upload: {
    maxSize: 10 * 1024 * 1024, // 最大10MB
    allowedTypes: ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.doc', '.docx', '.xls', '.xlsx'],
  },
};

// 环境变量配置
export const env = {
  isDev: process.env.NODE_ENV === 'development' || !process.env.NODE_ENV,
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  
  // 应用配置
  app: {
    port: process.env.PORT || '3001',
    host: process.env.HOST || 'localhost',
    baseUrl: process.env.BASE_URL || `http://localhost:${process.env.PORT || 3001}`,
  },
  
  // 加密相关
  security: {
    jwtSecret: process.env.JWT_SECRET,
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  },
  
  // 数据库配置
  db: {
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || '3306',
    user: process.env.DB_USER || 'elysia',
    password: process.env.DB_PASSWORD || 'elysia',
    database: process.env.DB_NAME || 'elysia',
  },
  
  // Redis配置
  redis: {
    enabled: process.env.REDIS_ENABLED === 'true',
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || '6379',
    password: process.env.REDIS_PASSWORD || '',
  },
};