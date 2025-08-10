import { Elysia } from 'elysia';
import { jwt } from '@elysiajs/jwt';
import { bearer } from '@elysiajs/bearer';
import { 
  adminLogin, 
  refreshAdminToken, 
  adminLogout, 
  getAdminPermissions, 
  changeAdminPassword 
} from '../services/auth.service';
import { loginSchema, refreshTokenSchema, changePasswordSchema } from '../validators/auth.validator';
import { success, unauthorized, badRequest } from '../../common/utils/response';
import { redisClient } from '../../common/config/database';
import { generateRandomString } from '../../common/utils/crypto';
import { jwtConfig, refreshJwtConfig, securityConfig } from '../../common/config';

// 管理员认证控制器
export const adminAuthController = new Elysia({ prefix: '/auth' })
  .use(jwt(jwtConfig))
  .use(jwt(refreshJwtConfig))
  .use(bearer())
  
  // 管理员登录
  .post('/login', async ({ body, jwt, refreshJwt, set, headers }) => {
    const { username, password } = body;
    const result = await adminLogin(username, password, jwt.sign, refreshJwt.sign);
    
    if (!result) {
      set.status = 401;
      return unauthorized('用户名或密码错误');
    }
    
    if ('error' in result) {
      set.status = 401;
      return unauthorized(result.error);
    }
    
    // 记录管理员登录日志
    console.log(`管理员登录: ${result.user.username} (ID: ${result.user.id}), IP: ${headers['x-forwarded-for'] || 'unknown'}`)
    
    return success(result, '管理员登录成功');
  }, {
    body: loginSchema,
  })
  
  // 管理员登出
  .post('/logout', async ({ bearer, jwt, set, headers }) => {
    if (!bearer) {
      set.status = 401;
      return unauthorized();
    }
    
    // 验证令牌
    const user = await jwt.verify(bearer);
    if (!user || !user.isAdmin) {
      set.status = 401;
      return unauthorized();
    }
    
    try {
      const result = await adminLogout(user.id, bearer);
      
      // 记录管理员登出日志
      console.log(`管理员登出: ${user.username} (ID: ${user.id}), IP: ${headers['x-forwarded-for'] || 'unknown'}`);
      
      return success(null, '登出成功');
    } catch (error) {
      console.error('注销失败:', error);
      return success(null, '登出成功'); // 即使失败也告诉用户成功了
    }
  })
  
  // 刷新管理员Token
  .post('/refresh', async ({ body, jwt, refreshJwt, set }) => {
    const result = await refreshAdminToken(
      body.refreshToken, 
      refreshJwt.verify, 
      jwt.sign
    );
    
    if (!result) {
      set.status = 401;
      return unauthorized('刷新令牌无效或已过期');
    }
    
    return success(result, '刷新成功');
  }, {
    body: refreshTokenSchema,
  })
  
  // 获取管理员信息
  .get('/profile', async ({ bearer, jwt, set }) => {
    if (!bearer) {
      set.status = 401;
      return unauthorized();
    }
    
    // 验证令牌
    const user = await jwt.verify(bearer);
    if (!user || !user.isAdmin) {
      set.status = 401;
      return unauthorized('无效的管理员令牌');
    }
    
    try {
      // 获取管理员权限
      const permissions = await getAdminPermissions(user.id);
      
      // 返回管理员信息
      return success({
        id: user.id,
        username: user.username,
        roles: user.roles,
        permissions,
        isAdmin: true
      }, '获取管理员信息成功');
    } catch (error) {
      console.error('获取管理员信息失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取管理员信息失败' };
    }
  })
  
  // 修改管理员密码
  .post('/change-password', async ({ body, bearer, jwt, set, headers }) => {
    if (!bearer) {
      set.status = 401;
      return unauthorized();
    }
    
    // 验证令牌
    const user = await jwt.verify(bearer);
    if (!user || !user.isAdmin) {
      set.status = 401;
      return unauthorized('无效的管理员令牌');
    }
    
    const result = await changeAdminPassword(
      user.id, 
      body.oldPassword, 
      body.newPassword
    );
    
    if (!result) {
      set.status = 400;
      return badRequest('原密码错误');
    }
    
    // 记录修改密码日志
    console.log(`管理员修改密码: ${user.username} (ID: ${user.id}), IP: ${headers['x-forwarded-for'] || 'unknown'}`);
    
    return success(null, '密码修改成功');
  }, {
    body: changePasswordSchema,
  })
  
  // 获取验证码
  .get('/captcha', async ({ set }) => {
    // 生成验证码ID和验证码
    const captchaId = generateRandomString(32);
    const captcha = Math.floor(100000 + Math.random() * 900000).toString();
    
    try {
      // 在实际项目中，你应该使用图形验证码库生成图像
      // 这里简化处理，直接返回验证码文本
      // 如果Redis连接正常，则将验证码存储到Redis，使用配置的过期时间
      if (redisClient && redisClient.isReady) {
        await redisClient.set(`${securityConfig.captcha.redisKeyPrefix}admin:${captchaId}`, captcha, {
          EX: securityConfig.captcha.expiry,
        });
      }
    } catch (error) {
      console.error('Redis存储验证码失败:', error);
      // 即使存储失败也继续返回验证码
    }
    
    return success({
      captchaId,
      captcha, // 注意：实际项目中应该返回图像而不是文本
    }, '验证码获取成功');
  });