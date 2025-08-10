import winston from 'winston';
import { PrismaClient } from '@prisma/client';

// 创建Winston日志记录器
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'elysia-vue-admin' },
  transports: [
    // 输出到控制台
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, ...metadata }) => {
          let meta = '';
          if (Object.keys(metadata).length > 0 && metadata.service) {
            meta = JSON.stringify(metadata);
          }
          return `${timestamp} [${level}] : ${message} ${meta}`;
        })
      ),
    }),
    // 输出到文件
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// 记录操作日志到数据库
export const logOperation = async (logData: {
  userId?: number;
  username?: string;
  operation: string;
  method?: string;
  path?: string;
  status?: number;
  ip?: string;
  userAgent?: string;
  requestData?: string;
  responseData?: string;
  executionTime?: number;
  userType?: 'admin' | 'user';
}) => {
  try {
    // 为了避免主应用启动时的依赖问题，这里创建一个临时的Prisma实例
    // 注意：这不是一个好的做法，但在当前场景下可以避免启动阻塞
    const tempPrisma = new PrismaClient();
    await tempPrisma.$connect();
    
    // 记录操作日志
    await tempPrisma.systemLog.create({
      data: {
        userId: logData.userId,
        username: logData.username,
        operation: logData.operation,
        method: logData.method,
        path: logData.path,
        status: logData.status,
        ip: logData.ip,
        userAgent: logData.userAgent,
        requestData: logData.requestData,
        responseData: logData.responseData,
        executionTime: logData.executionTime,
        userType: logData.userType,
        createdAt: new Date(),
      },
    });
    
    // 断开临时连接
    await tempPrisma.$disconnect();
  } catch (error) {
    logger.error(`记录操作日志失败: ${error}`);
  }
};

export default logger;