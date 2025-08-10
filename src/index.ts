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
    console.error(`错误 [${code}]: ${error.message}`);
    set.status = code === 'NOT_FOUND' ? 404 : 500;
    return {
      code: set.status,
      data: null,
      msg: code === 'NOT_FOUND' ? '接口不存在' : '服务器内部错误'
    };
  })
  .use(appRouter)
  .listen(serverConfig.port, ({ hostname, port }) => {
    console.log(`🦊 ${appInfo.name} v${appInfo.version} 正在运行于 http://${hostname}:${port}`);
    console.log(`📝 API文档地址: http://${hostname}:${port}/swagger`);
  });

export default app;