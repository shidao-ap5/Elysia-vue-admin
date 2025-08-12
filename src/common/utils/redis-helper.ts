import { createClient, RedisClientType } from 'redis';

/**
 * Redis客户端包装类，提供更健壮的Redis操作
 */
export class RedisHelper {
  private client: RedisClientType | null = null;
  private isConnecting = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // 初始重连延迟1秒
  private connectionTimeout = 5000; // 连接超时5秒

  // 配置选项
  private options: {
    url: string;
    enabled: boolean;
    onError?: (err: Error) => void;
    onConnect?: () => void;
    onReady?: () => void;
  };

  constructor(options: {
    url: string;
    enabled?: boolean;
    onError?: (err: Error) => void;
    onConnect?: () => void;
    onReady?: () => void;
  }) {
    this.options = {
      url: options.url,
      enabled: options.enabled !== false, // 默认启用
      onError: options.onError,
      onConnect: options.onConnect,
      onReady: options.onReady
    };
  }

  /**
   * 连接到Redis服务器
   */
  async connect(): Promise<boolean> {
    if (!this.options.enabled) {
      console.log('Redis is disabled in configuration');
      return false;
    }

    if (this.client?.isOpen) {
      return true;
    }

    // 如果之前连接失败，先关闭旧连接
    if (this.client) {
      try {
        await this.client.quit().catch(() => {});
        this.client = null;
      } catch (error) {
        console.warn('Error while closing previous Redis connection:', 
          error instanceof Error ? error.message : String(error));
      }
    }

    if (this.isConnecting) {
      console.log('Redis connection already in progress');
      
      // 等待已有的连接尝试完成
      let attempts = 0;
      while (this.isConnecting && attempts < 10) {
        await new Promise(resolve => setTimeout(resolve, 500));
        attempts++;
      }
      
      return this.client?.isOpen || false;
    }

    this.isConnecting = true;
    console.log('Establishing Redis connection...');

    try {
      this.client = createClient({
        url: this.options.url,
        socket: {
          connectTimeout: this.connectionTimeout,
          reconnectStrategy: (retries) => {
            const delay = Math.min(retries * 100, 3000); // 指数退避策略
            console.log(`Redis reconnect attempt ${retries}, retrying in ${delay}ms`);
            return delay;
          },
          keepAlive: 5000, // 开启TCP keepalive 每5秒发送一次keepalive包
          noDelay: true, // 禁用Nagle算法，提高实时性
          timeout: 10000 // 增加socket操作超时
        },
        pingInterval: 10000 // 每10秒ping一次服务器保持连接
      });

      // 错误处理
      this.client.on('error', (err) => {
        // 更精细的错误处理，区分不同类型的错误
        if (err.message.includes('Socket closed unexpectedly')) {
          console.warn('Redis connection dropped: Socket closed unexpectedly. Reconnecting...');
        } else if (err.message.includes('ECONNREFUSED')) {
          console.error('Redis server refused connection. Check if Redis is running.');
        } else if (err.message.includes('ETIMEDOUT')) {
          console.error('Redis connection timed out. Check network or server status.');
        } else {
          console.error('Redis client error:', err.message);
        }
        
        if (this.options.onError) {
          this.options.onError(err);
        }
      });

      // 连接事件
      this.client.on('connect', () => {
        console.log('Redis client connected');
        this.reconnectAttempts = 0; // 重置重连计数
        if (this.options.onConnect) {
          this.options.onConnect();
        }
      });

      // 就绪事件
      this.client.on('ready', () => {
        console.log('Redis client ready');
        if (this.options.onReady) {
          this.options.onReady();
        }
      });

      // 重连事件
      this.client.on('reconnecting', () => {
        console.log('Redis client reconnecting...');
      });

      // 结束事件
      this.client.on('end', () => {
        console.log('Redis client connection closed');
      });

      // 连接超时处理
      const connectionPromise = this.client.connect();
      const timeoutPromise = new Promise<boolean>((_, reject) => {
        setTimeout(() => reject(new Error('Redis connection timeout')), this.connectionTimeout);
      });

      await Promise.race([connectionPromise, timeoutPromise]);
      this.isConnecting = false;
      return true;
    } catch (error) {
      this.isConnecting = false;
      console.error('Redis connection error:', error instanceof Error ? error.message : String(error));
      return false;
    }
  }

  /**
   * 关闭Redis连接
   */
  async disconnect(): Promise<void> {
    if (this.client?.isOpen) {
      try {
        await this.client.quit();
        console.log('Redis connection closed gracefully');
      } catch (error) {
        console.error('Error closing Redis connection:', error instanceof Error ? error.message : String(error));
      }
    }
    this.client = null;
  }

  /**
   * 获取Redis客户端
   */
  getClient(): RedisClientType | null {
    return this.client;
  }

  /**
   * 检查Redis客户端是否可用
   */
  isAvailable(): boolean {
    return this.client !== null && this.client.isOpen;
  }

  /**
   * 安全地执行Redis操作
   * @param operation 要执行的操作函数
   * @param fallback 操作失败时的回退值
   */
  async safeExecute<T>(operation: (client: RedisClientType) => Promise<T>, fallback?: T): Promise<T | undefined> {
    // 如果Redis已禁用，直接返回fallback
    if (!this.options.enabled) {
      return fallback;
    }

    // 重试次数和延迟
    let retries = 0;
    const maxRetries = 3;
    const retryDelay = 1000; // 1秒重试延迟

    // 执行Redis操作的函数
    const executeOperation = async (): Promise<T | undefined> => {
      // 检查客户端状态，如果未连接则尝试重连
      if (!this.client?.isOpen) {
        try {
          console.log('Redis client not connected, attempting to connect...');
          const connected = await this.connect();
          if (!connected) {
            console.warn('Failed to connect to Redis, returning fallback value');
            return fallback;
          }
        } catch (error) {
          console.error('Failed to connect to Redis:', error instanceof Error ? error.message : String(error));
          return fallback;
        }
      }

      // 确保客户端存在
      if (!this.client) {
        return fallback;
      }

      try {
        // 执行实际操作
        return await operation(this.client);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        
        // 判断是否是连接相关错误
        const isConnectionError = errorMessage.includes('Socket closed') || 
                                  errorMessage.includes('Connection is closed') ||
                                  errorMessage.includes('not connected') ||
                                  errorMessage.includes('connection lost') ||
                                  errorMessage.includes('stream isn');
        
        if (isConnectionError && retries < maxRetries) {
          // 连接错误时递增重试计数
          retries++;
          console.warn(`Redis operation failed due to connection issue. Retrying (${retries}/${maxRetries})...`);
          
          // 重置客户端状态
          this.client = null;
          
          // 延迟后重试
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          
          // 重试操作
          return executeOperation();
        }
        
        // 记录错误但不阻止应用程序
        if (isConnectionError) {
          console.error('Redis connection error after retries:', errorMessage);
        } else {
          console.error('Redis operation error:', errorMessage);
        }
        
        // 其他错误或重试次数超过限制，返回fallback
        return fallback;
      }
    };

    // 启动操作执行
    return executeOperation();
  }

  /**
   * 安全地设置键值
   */
  async set(key: string, value: string, options?: { EX?: number }): Promise<boolean> {
    return await this.safeExecute<boolean>(async (client) => {
      await client.set(key, value, options);
      return true;
    }, false) || false;
  }

  /**
   * 安全地获取键值
   */
  async get(key: string): Promise<string | null> {
    return await this.safeExecute<string | null>(async (client) => {
      return await client.get(key);
    }, null) || null;
  }

  /**
   * 安全地删除键
   */
  async del(key: string): Promise<boolean> {
    return await this.safeExecute<boolean>(async (client) => {
      await client.del(key);
      return true;
    }, false) || false;
  }

  /**
   * 安全地设置键的过期时间
   */
  async expire(key: string, seconds: number): Promise<boolean> {
    return await this.safeExecute<boolean>(async (client) => {
      const result = await client.expire(key, seconds);
      return result === 1; // Redis返回1表示成功，0表示键不存在
    }, false) || false;
  }
}