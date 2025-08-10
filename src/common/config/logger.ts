/**
 * 日志配置
 */

// 日志级别
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

// 日志配置
export const loggerConfig = {
  // 日志级别
  level: process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG,
  
  // 日志文件配置
  files: {
    // 是否启用文件日志
    enabled: process.env.LOG_FILE_ENABLED === 'true',
    // 日志文件路径
    error: 'logs/error.log',
    combined: 'logs/combined.log',
    // 日志文件大小上限(字节)
    maxSize: 10 * 1024 * 1024, // 10MB
    // 保留的日志文件数量
    maxFiles: 5,
    // 是否使用日期格式作为文件名
    useDatePattern: true,
  },
  
  // 控制台日志配置
  console: {
    // 是否启用控制台日志
    enabled: true,
    // 是否使用颜色
    colorized: true,
  },
  
  // 格式配置
  format: {
    // 时间戳格式
    timestamp: 'YYYY-MM-DD HH:mm:ss',
    // 是否包含元数据
    includeMetadata: process.env.NODE_ENV !== 'production',
    // 是否打印堆栈信息
    includeStackTrace: process.env.NODE_ENV !== 'production',
  },
  
  // 默认元数据
  defaultMeta: {
    service: 'elysia-vue-admin',
  },
};

// 操作日志配置
export const operationLogConfig = {
  // 是否启用操作日志
  enabled: true,
  // 是否记录到数据库
  saveToDatabase: true,
  // 是否记录请求数据
  logRequestData: true,
  // 是否记录响应数据
  logResponseData: true,
  // 是否记录IP地址
  logIpAddress: true,
  // 是否记录用户代理信息
  logUserAgent: true,
  // 是否记录执行时间
  logExecutionTime: true,
  // 排除的路径前缀
  excludePaths: ['/swagger', '/static', '/public'],
};

// 错误日志配置
export const errorLogConfig = {
  // 是否启用错误日志
  enabled: true,
  // 是否记录到数据库
  saveToDatabase: true,
  // 是否通知管理员
  notifyAdmin: process.env.NODE_ENV === 'production',
  // 通知阈值(错误次数达到此值时通知)
  notificationThreshold: 10,
};