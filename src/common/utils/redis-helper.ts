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

    if (this.isConnecting) {
      console.log('Redis connection already in progress');
      return false;
    }

    this.isConnecting = true;

    try {
      this.client = createClient({
        url: this.options.url,
        socket: {
          connectTimeout: this.connectionTimeout,
          reconnectStrategy: (retries) => {
            if (retries > 3) {
              console.warn(`Redis reconnect attempt ${retries} failed`);
              return new Error('Redis connection retries exhausted');
            }
            return Math.min(retries * 100, 3000); // 指数退避策略
          }
        }
      });

      // 错误处理
      this.client.on('error', (err) => {
        console.error('Redis client error:', err.message);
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
    if (!this.options.enabled) {
      return fallback;
    }

    if (!this.client?.isOpen) {
      try {
        const connected = await this.connect();
        if (!connected) {
          return fallback;
        }
      } catch (error) {
        console.error('Failed to connect to Redis:', error instanceof Error ? error.message : String(error));
        return fallback;
      }
    }

    try {
      if (this.client) {
        return await operation(this.client);
      }
      return fallback;
    } catch (error) {
      console.error('Redis operation error:', error instanceof Error ? error.message : String(error));
      
      // 如果是连接错误，尝试重连
      if (error instanceof Error && 
         (error.message.includes('Socket closed') || 
          error.message.includes('Connection is closed') ||
          error.message.includes('not connected'))) {
        
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`Attempting to reconnect to Redis (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
          
          // 延迟重连
          await new Promise(resolve => setTimeout(resolve, this.reconnectDelay * this.reconnectAttempts));
          
          try {
            await this.connect();
            if (this.client?.isOpen) {
              return await operation(this.client);
            }
          } catch (reconnectError) {
            console.error('Redis reconnect failed:', 
              reconnectError instanceof Error ? reconnectError.message : String(reconnectError));
          }
        }
      }
      
      return fallback;
    }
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