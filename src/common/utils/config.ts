import { PrismaClient } from '@prisma/client';
import { redisClient } from '../config/database';
import { appInfo, securityConfig } from '../config';

/**
 * 配置项类型定义
 */
export interface ConfigItem {
  id: number;
  group: string;
  name: string;
  key: string;
  value: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  description?: string;
  sort: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// 配置缓存，减少数据库查询
const configCache: Record<string, any> = {
  // 预设默认配置
  'system.name': appInfo.name,
  'system.version': appInfo.version,
  'system.description': appInfo.description,
  'system.login.limit': 5,
  'system.login.expire': '2h',
  'system.refresh.expire': '7d',
  'upload.size': securityConfig.upload.maxSize / (1024 * 1024),
  'upload.extensions': securityConfig.upload.allowedTypes.join(',').replace(/\./g, ''),
};

// 配置缓存过期时间(毫秒)
const CACHE_TTL = 5 * 60 * 1000; // 5分钟
// 缓存时间戳
let cacheTimestamp = Date.now();

/**
 * 从数据库加载所有配置
 */
export const loadDbConfigs = async (): Promise<void> => {
  try {
    const { prisma } = await import('../config/database');
    
    try {
      // @ts-ignore - 动态访问prisma模型
      const configs = await prisma.config?.findMany();
      
      if (configs && Array.isArray(configs)) {
        configs.forEach(config => {
          if (config.key) {
            // 类型转换
            let value = config.value;
            switch(config.type) {
              case 'number':
                value = Number(value);
                break;
              case 'boolean':
                value = String(value).toLowerCase() === 'true';
                break;
              case 'json':
                try {
                  value = JSON.parse(value);
                } catch (e) {
                  console.error(`解析JSON配置失败: ${config.key}`, e);
                }
                break;
            }
            
            // 更新缓存
            configCache[config.key] = value;
          }
        });
        
        console.log(`已从数据库加载了 ${configs.length} 条配置`);
        cacheTimestamp = Date.now();
      }
    } catch (error) {
      console.warn('查询配置表失败，将使用默认配置', error);
    }
  } catch (error) {
    console.warn('数据库访问失败，将使用默认配置', error);
  }
};

/**
 * 获取配置值(异步)
 * @param key 配置键
 * @param defaultValue 默认值(如果配置不存在)
 */
export const getConfig = async <T>(key: string, defaultValue?: T): Promise<T> => {
  // 如果配置已存在于缓存中，直接返回
  if (key in configCache) {
    return configCache[key] as T;
  }
  
  // 尝试从Redis获取(如果Redis可用)
  if (redisClient?.isReady) {
    try {
      const redisKey = `config:${key}`;
      const value = await redisClient.get(redisKey);
      
      if (value) {
        // 解析值并更新缓存
        try {
          const parsed = JSON.parse(value);
          configCache[key] = parsed;
          return parsed as T;
        } catch {
          // 如果不是JSON，直接返回字符串
          configCache[key] = value;
          return value as unknown as T;
        }
      }
    } catch (error) {
      console.warn(`从Redis获取配置失败: ${key}`, error);
    }
  }
  
  // 如果找不到配置，返回默认值
  return defaultValue as T;
};

/**
 * 获取配置值(同步版本)
 * @param key 配置键
 * @param defaultValue 默认值
 */
export const getConfigSync = <T>(key: string, defaultValue?: T): T => {
  // 如果配置已存在于缓存中，直接返回
  if (key in configCache) {
    return configCache[key] as T;
  }
  
  // 否则返回默认值
  return defaultValue as T;
};

/**
 * 设置配置值到内存缓存
 * @param key 配置键
 * @param value 配置值
 */
export const setConfigCache = async (key: string, value: any): Promise<void> => {
  // 更新内存缓存
  configCache[key] = value;
  
  // 如果Redis可用，也缓存到Redis
  if (redisClient?.isReady) {
    try {
      const redisKey = `config:${key}`;
      const redisValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
      await redisClient.set(redisKey, redisValue, { EX: Math.floor(CACHE_TTL / 1000) });
    } catch (error) {
      console.warn(`缓存配置到Redis失败: ${key}`, error);
    }
  }
};

/**
 * 保存配置到数据库
 * @param key 配置键
 * @param value 配置值
 * @param options 配置选项
 */
export const saveConfigToDb = async (
  key: string, 
  value: any, 
  options?: {
    group?: string;
    name?: string;
    type?: 'string' | 'number' | 'boolean' | 'json';
    description?: string;
  }
): Promise<boolean> => {
  try {
    const { prisma } = await import('../config/database');
    
    // 确定值的类型
    const type = options?.type || (
      typeof value === 'number' ? 'number' :
      typeof value === 'boolean' ? 'boolean' :
      typeof value === 'object' ? 'json' :
      'string'
    );
    
    // 转换为字符串存储
    const stringValue = type === 'json' ? JSON.stringify(value) : String(value);
    
    // @ts-ignore - 动态访问prisma模型
    const configModel = prisma.config;
    
    if (!configModel) {
      console.warn('配置模型不可用，无法保存到数据库');
      return false;
    }

    // 尝试更新现有配置，如果不存在则创建
    const existing = await configModel.findFirst({
      where: { key }
    });
    
    if (existing) {
      await configModel.update({
        where: { id: existing.id },
        data: { 
          value: stringValue,
          ...(options?.description ? { description: options.description } : {}),
          updatedAt: new Date()
        }
      });
    } else {
      await configModel.create({
        data: {
          key,
          value: stringValue,
          type,
          group: options?.group || 'other',
          name: options?.name || key,
          description: options?.description || '',
          sort: 0
        }
      });
    }
    
    return true;
  } catch (error) {
    console.error(`保存配置到数据库失败: ${key}`, error);
    return false;
  }
};

/**
 * 刷新配置缓存
 */
export const refreshConfigCache = async (): Promise<void> => {
  // 检查缓存是否过期
  if (Date.now() - cacheTimestamp > CACHE_TTL) {
    await loadDbConfigs();
  }
};

/**
 * 初始化配置
 */
export const initConfig = async (): Promise<void> => {
  console.log('正在加载系统配置...');
  await loadDbConfigs();
  console.log('系统配置加载完成');
};