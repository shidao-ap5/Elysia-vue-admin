import { Elysia } from 'elysia';
import { jwt } from '@elysiajs/jwt';
import { bearer } from '@elysiajs/bearer';
import { 
  getMenuRoutes, 
  getMenuList, 
  getMenuDetail, 
  createMenu, 
  updateMenu, 
  deleteMenu, 
  updateMenuStatus, 
  getAllMenus 
} from '../services/menu.service';
import { 
  createMenuSchema, 
  updateMenuSchema, 
  menuQuerySchema, 
  updateMenuStatusSchema 
} from '../validators/menu.validator';
import { success, unauthorized, badRequest, notFound } from '../../common/utils/response';
import { jwtConfig } from '../../common/config';

// 菜单管理控制器
export const menuController = new Elysia({ prefix: '/menu' })
  .use(jwt(jwtConfig))
  .use(bearer())
  
  // 权限验证中间件
  .derive({ as: 'global' }, async ({ bearer, jwt, set }) => {
    if (!bearer) {
      set.status = 401;
      return unauthorized();
    }
    
    // 验证令牌
    const payload = await jwt.verify(bearer);
    if (!payload || !payload.isAdmin) {
      set.status = 401;
      return unauthorized('无效的管理员令牌');
    }
    
    return { user: payload };
  })
  
  // 获取当前管理员的菜单路由（用于前端动态路由权限）
  .get('/route', async ({ user, set }) => {
    try {
      if (!user || typeof user !== 'object' || !('id' in user)) {
        set.status = 401;
        return unauthorized('无效的用户信息');
      }
      
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
      const routes = await getMenuRoutes(userId);
      
      return success(routes, '获取菜单路由成功');
    } catch (error) {
      console.error('获取菜单路由失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取菜单路由失败' };
    }
  })
  
  // 获取菜单列表（分页/筛选等）
  .get('/list', async ({ query, set }) => {
    try {
      const result = await getMenuList({
        page: query.page || 1,
        pageSize: query.pageSize || 100,  // 菜单通常数量不多，默认大一点
        name: query.name,
        status: query.status !== undefined ? Number(query.status) : undefined
      });
      
      return success(result, '获取菜单列表成功');
    } catch (error) {
      console.error('获取菜单列表失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取菜单列表失败' };
    }
  }, {
    query: menuQuerySchema,
  })
  
  // 获取所有菜单（树形结构，用于下拉选择等）
  .get('/all', async ({ set }) => {
    try {
      const menus = await getAllMenus();
      return success(menus, '获取所有菜单成功');
    } catch (error) {
      console.error('获取所有菜单失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取所有菜单失败' };
    }
  })
  
  // 获取菜单详情
  .get('/detail/:id', async ({ params, set }) => {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return badRequest('无效的菜单ID');
      }
      
      const menu = await getMenuDetail(id);
      if (!menu) {
        set.status = 404;
        return notFound('菜单不存在');
      }
      
      return success(menu, '获取菜单详情成功');
    } catch (error) {
      console.error('获取菜单详情失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取菜单详情失败' };
    }
  })
  
  // 添加新菜单
  .post('/add', async ({ body, set }) => {
    try {
      const result = await createMenu(body);
      
      if ('error' in result) {
        set.status = 400;
        return badRequest(result.error);
      }
      
      return success(result, '创建菜单成功');
    } catch (error) {
      console.error('创建菜单失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '创建菜单失败' };
    }
  }, {
    body: createMenuSchema,
  })
  
  // 编辑菜单信息
  .post('/edit/:id', async ({ params, body, set }) => {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return badRequest('无效的菜单ID');
      }
      // 检查菜单是否存在
      const menu = await getMenuDetail(id);
      if (!menu) {
        set.status = 404;
        return notFound('菜单不存在');
      }
      
      const result = await updateMenu(id, body);
      
      if ('error' in result) {
        set.status = 400;
        return badRequest(result.error);
      }
      
      return success(null, '更新菜单成功');
    } catch (error) {
      console.error('更新菜单失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '更新菜单失败' };
    }
  }, {
    body: updateMenuSchema,
  })
  
  // 删除菜单
  .post('/delete/:id', async ({ params, set }) => {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return badRequest('无效的菜单ID');
      }
      
      // 检查菜单是否存在
      const menu = await getMenuDetail(id);
      if (!menu) {
        set.status = 404;
        return notFound('菜单不存在');
      }
      
      const result = await deleteMenu(id);
      
      if ('error' in result) {
        set.status = 400;
        return badRequest(result.error);
      }
      
      return success(null, '删除菜单成功');
    } catch (error) {
      console.error('删除菜单失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '删除菜单失败' };
    }
  })
  
  // 更新菜单状态（启用/禁用）
  .post('/status/:id', async ({ params, body, set }) => {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return badRequest('无效的菜单ID');
      }
      
      // 检查菜单是否存在
      const menu = await getMenuDetail(id);
      if (!menu) {
        set.status = 404;
        return notFound('菜单不存在');
      }
      
      const result = await updateMenuStatus(id, body.status);
      
      if ('error' in result) {
        set.status = 400;
        return badRequest(result.error);
      }
      
      return success(null, '更新菜单状态成功');
    } catch (error) {
      console.error('更新菜单状态失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '更新菜单状态失败' };
    }
  }, {
    body: updateMenuStatusSchema,
  });