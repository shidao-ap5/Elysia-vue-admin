import { Elysia } from 'elysia';
import { jwt } from '@elysiajs/jwt';
import { bearer } from '@elysiajs/bearer';
import { 
  getAdminList, 
  getAdminDetail, 
  createAdmin, 
  updateAdmin, 
  deleteAdmin, 
  getMyProfile, 
  updateMyProfile
} from '../services/admin.service';
// Import validators from auth.validator.ts
import { 
  createAdminSchema, 
  updateAdminSchema, 
  adminQuerySchema 
} from '../validators/auth.validator';

// Define updateProfileSchema directly here since it's simple
import { t } from 'elysia';

const updateProfileSchema = t.Object({
  realName: t.Optional(
    t.String({
      maxLength: 50,
      error: '真实姓名不能超过50个字符',
    })
  ),
  email: t.Optional(
    t.String({
      format: 'email',
      error: '邮箱格式不正确',
    })
  ),
  phone: t.Optional(
    t.String({
      pattern: '^1[3-9]\\d{9}$',
      error: '手机号格式不正确',
    })
  ),
  avatar: t.Optional(
    t.String({
      maxLength: 255,
      error: '头像链接不能超过255个字符',
    })
  ),
});
import { success, unauthorized, badRequest, notFound } from '../../common/utils/response';
import { jwtConfig } from '../../common/config';

// 管理员管理控制器
export const adminController = new Elysia({ prefix: '/admin' })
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
  
  // 获取管理员列表（分页/筛选等）
  .get('/list', async ({ query, user, set }) => {
    try {
      const result = await getAdminList({
        page: query.page || 1,
        pageSize: query.pageSize || 10,
        username: query.username,
        status: query.status !== undefined ? Number(query.status) : undefined,
        roleId: query.roleId ? Number(query.roleId) : undefined
      });
      
      return success(result, '获取管理员列表成功');
    } catch (error) {
      console.error('获取管理员列表失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取管理员列表失败' };
    }
  }, {
    query: adminQuerySchema,
  })
  
  // 获取管理员详情
  .get('/detail/:id', async ({ params, user, set }) => {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return badRequest('无效的管理员ID');
      }
      
      const admin = await getAdminDetail(id);
      if (!admin) {
        set.status = 404;
        return notFound('管理员不存在');
      }
      
      return success(admin, '获取管理员详情成功');
    } catch (error) {
      console.error('获取管理员详情失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取管理员详情失败' };
    }
  })
  
  // 获取当前登录管理员信息
  .get('/myself', async ({ user, set }) => {
    try {
      if (!user || typeof user !== 'object' || !('id' in user)) {
        set.status = 401;
        return unauthorized('无效的用户信息');
      }
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
      const profile = await getMyProfile(userId);
      
      if (!profile) {
        set.status = 404;
        return notFound('获取个人信息失败');
      }
      
      return success(profile, '获取个人信息成功');
    } catch (error) {
      console.error('获取个人信息失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取个人信息失败' };
    }
  })
  
  // 添加新管理员
  .post('/add', async ({ body, user, set }) => {
    try {
      // 检查当前用户是否有创建管理员的权限
      // 这里可以添加更复杂的权限检查逻辑
      
      const result = await createAdmin(body);
      if ('error' in result) {
        set.status = 400;
        return badRequest(result.error);
      }
      
      return success(result, '创建管理员成功');
    } catch (error) {
      console.error('创建管理员失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '创建管理员失败' };
    }
  }, {
    body: createAdminSchema,
  })
  
  // 编辑管理员信息
  .post('/edit/:id', async ({ params, body, user, set }) => {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return badRequest('无效的管理员ID');
      }
      
      // 检查管理员是否存在
      const admin = await getAdminDetail(id);
      if (!admin) {
        set.status = 404;
        return notFound('管理员不存在');
      }
      
      const result = await updateAdmin(id, body);
      if ('error' in result) {
        set.status = 400;
        return badRequest(result.error);
      }
      
      return success(null, '更新管理员成功');
    } catch (error) {
      console.error('更新管理员失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '更新管理员失败' };
    }
  }, {
    body: updateAdminSchema,
  })
  
  // 删除管理员
  .post('/delete/:id', async ({ params, user, set }) => {
    try {
      const id = Number(params.id);
      if (isNaN(id)) {
        set.status = 400;
        return badRequest('无效的管理员ID');
      }
      
      // 检查是否是删除自己
      if (!user || typeof user !== 'object' || !('id' in user)) {
        set.status = 401;
        return unauthorized('无效的用户信息');
      }
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
      if (id === userId) {
        set.status = 400;
        return badRequest('不能删除当前登录的管理员账号');
      }
      
      // 检查管理员是否存在
      const admin = await getAdminDetail(id);
      if (!admin) {
        set.status = 404;
        return notFound('管理员不存在');
      }
      
      const result = await deleteAdmin(id);
      if (!result) {
        set.status = 500;
        return { code: 500, data: null, msg: '删除管理员失败' };
      }
      
      return success(null, '删除管理员成功');
    } catch (error) {
      console.error('删除管理员失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '删除管理员失败' };
    }
  })
  
  // 编辑当前登录管理员信息
  .post('/edit-self', async ({ body, user, set }) => {
    try {
      if (!user || typeof user !== 'object' || !('id' in user)) {
        set.status = 401;
        return unauthorized('无效的用户信息');
      }
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
      
      const result = await updateMyProfile(userId, body);
      if ('error' in result) {
        set.status = 400;
        return badRequest(result.error);
      }
      
      return success(null, '更新个人信息成功');
    } catch (error) {
      console.error('更新个人信息失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '更新个人信息失败' };
    }
  }, {
    body: updateProfileSchema,
  });