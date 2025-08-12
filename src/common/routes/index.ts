import { Elysia } from 'elysia';
import { adminAuthController } from '../../admin/controllers/auth.controller';
import { adminController } from '../../admin/controllers/admin.controller';
import { menuController } from '../../admin/controllers/menu.controller';
import { apiAuthController } from '../../api/controllers/auth.controller';
import { configController } from '../../api/controllers/config.controller';
import { appInfo } from '../config';
import { getConfig, getConfigSync } from '../utils/config';

/**
 * 系统公共路由，集中管理所有路由
 */
export const appRouter = new Elysia()
  // 根路由
  .get('/', async () => {
    // 尝试从数据库配置获取系统名称和版本
    const name = await getConfig('system.name', appInfo.name);
    const version = await getConfig('system.version', appInfo.version);
    
    return {
      name,
      version,
      status: 'running'
    };
  })
  
  // 管理员相关路由 - 前缀 /admin
  .group('/admin', app => app
    // 管理员认证相关路由
    .use(adminAuthController)
    // 管理员管理相关路由
    .use(adminController)
    // 菜单管理相关路由
    .use(menuController)
    
    // 后续可以添加更多管理员模块路由
    // .use(adminRoleController)
  )
  
  // 用户API相关路由 - 前缀 /api
  .group('/api', app => app
    // 用户认证相关路由
    .use(apiAuthController)
    // 网站配置相关路由
    .use(configController)
    // 后续可以添加更多用户模块路由
    // .use(userProfileController)
    // .use(userArticleController)
  );