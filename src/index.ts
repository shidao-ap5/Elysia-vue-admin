import { Elysia } from 'elysia';
import { swagger } from '@elysiajs/swagger';
import { cors } from '@elysiajs/cors';
import { initDatabase, closeDatabase } from './common/config/database';
import { appRouter } from './common/routes';
import { appInfo, serverConfig, corsConfig, swaggerConfig } from './common/config';

const app = new Elysia()
  .use(cors(corsConfig))
  .use(swagger(swaggerConfig))
  .onStart(async () => {
    console.log('正在启动Elysia-vue-admin...');
    const dbConnected = await initDatabase();
    if (!dbConnected) {
      console.warn('数据库初始化失败，某些功能可能无法正常工作');
    } else {
      try {
        const { initConfig } = await import('./common/utils/config');
        await initConfig();
        console.log('系统配置加载完成');
      } catch (error) {
        console.warn('加载系统配置失败，将使用默认配置', error);
      }
    }
  })
  .onStop(async () => {
    console.log('正在关闭Elysia-vue-admin...');
    await closeDatabase();
  })
  .onError(({ error, code, set }) => {
    // 详细的错误处理，保留原始错误信息
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`错误 [${code}]:`, errorMessage);
    
    // 根据错误类型返回不同的响应
    if (code === 'VALIDATION') {
      set.status = 400;
      return {
        code: 400,
        data: null,
        msg: errorMessage.includes('Expected object') 
          ? '请求参数格式错误，请确保发送的是有效的JSON对象'
          : errorMessage || '请求参数验证失败'
      };
    }
    
    if (code === 'NOT_FOUND') {
      set.status = 404;
      return {
        code: 404,
        data: null,
        msg: '接口不存在'
      };
    }
    
    if (code === 'PARSE') {
      set.status = 400;
      return {
        code: 400,
        data: null,
        msg: '请求数据解析失败，请检查JSON格式'
      };
    }
    
    // 其他服务器错误
    set.status = 500;
    return {
      code: 500,
      data: null,
      msg: process.env.NODE_ENV === 'development' 
        ? `服务器内部错误: ${errorMessage}` 
        : '服务器内部错误'
    };
  })
  .use(appRouter)
  .listen(serverConfig.port, ({ hostname, port }) => {
    console.log(`🦊 ${appInfo.name} v${appInfo.version} 正在运行于 http://${hostname}:${port}`);
    console.log(`📝 API文档地址: http://${hostname}:${port}/swagger`);
  });

export default app;