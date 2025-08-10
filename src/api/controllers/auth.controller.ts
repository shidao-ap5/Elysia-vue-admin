import { Elysia } from 'elysia';
import { jwt } from '@elysiajs/jwt';
import { bearer } from '@elysiajs/bearer';
import { 
  userLogin, 
  userRegister, 
  refreshUserToken, 
  userLogout, 
  getUserPermissions, 
  changeUserPassword 
} from '../services/auth.service';
import { loginSchema, refreshTokenSchema, registerSchema, changePasswordSchema } from '../validators/auth.validator';
import { success, unauthorized, badRequest } from '../../common/utils/response';
import { prisma, redisClient } from '../../common/config/database';
import { generateRandomString } from '../../common/utils/crypto';
import { generateCaptchaImage, generateCaptchaText } from '../../common/utils/captcha';
import { jwtConfig, refreshJwtConfig, securityConfig } from '../../common/config';

// 用户认证控制器
export const apiAuthController = new Elysia({ prefix: '/auth' })
  .use(jwt(jwtConfig))
  .use(jwt(refreshJwtConfig))
  .use(bearer())
  
  // 用户登录
  .post('/login', async ({ body, jwt, refreshJwt, set, headers }) => {
    const { username, password } = body;
    const result = await userLogin(username, password, jwt.sign, refreshJwt.sign);
    
    if (!result) {
      set.status = 401;
      return unauthorized('用户名或密码错误');
    }
    
    if ('error' in result) {
      set.status = 401;
      return unauthorized(result.error);
    }
    
    // 记录用户登录日志
    console.log(`用户登录: ${result.user.username} (ID: ${result.user.id}), IP: ${headers['x-forwarded-for'] || 'unknown'}`);
    
    return success(result, '登录成功');
  }, {
    body: loginSchema,
  })
  
  // 用户注册
  .post('/register', async ({ body, set, headers }) => {
    const result = await userRegister(body);
    
    if (!result) {
      set.status = 400;
      return badRequest('用户名或邮箱已存在');
    }
    
    if ('error' in result) {
      set.status = 400;
      return badRequest(result.error);
    }
    
    // 记录用户注册日志
    console.log(`用户注册: ${result.username} (ID: ${result.id}), IP: ${headers['x-forwarded-for'] || 'unknown'}`);
    
    return success(
      {
        id: result.id,
        username: result.username,
        email: result.email,
        nickname: result.nickname
      },
      '注册成功'
    );
  }, {
    body: registerSchema,
  })
  
  // 用户登出
  .post('/logout', async ({ bearer, jwt, set, headers }) => {
    if (!bearer) {
      set.status = 401;
      return unauthorized();
    }
    
    // 验证令牌
    const user = await jwt.verify(bearer);
    if (!user || user.isAdmin) {
      set.status = 401;
      return unauthorized();
    }
    
    try {
      const result = await userLogout(user.id, bearer);
      
      // 记录用户登出日志
      console.log(`用户登出: ${user.username} (ID: ${user.id}), IP: ${headers['x-forwarded-for'] || 'unknown'}`);
      
      return success(null, '登出成功');
    } catch (error) {
      console.error('注销失败:', error);
      return success(null, '登出成功'); // 即使失败也告诉用户成功了
    }
  })
  
  // 刷新用户Token
  .post('/refresh', async ({ body, jwt, refreshJwt, set }) => {
    const result = await refreshUserToken(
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
  
  // 获取用户信息
  .get('/profile', async ({ bearer, jwt, set }) => {
    if (!bearer) {
      set.status = 401;
      return unauthorized();
    }
    
    // 验证令牌
    const user = await jwt.verify(bearer);
    if (!user || user.isAdmin) {
      set.status = 401;
      return unauthorized('无效的用户令牌');
    }
    
    try {
      // 获取用户详细信息
      const userDetail = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          username: true,
          nickname: true,
          email: true,
          realName: true,
          avatar: true,
          phone: true,
          gender: true,
          birthday: true,
          lastLoginTime: true,
          loginCount: true,
          groups: {
            include: {
              group: {
                select: {
                  id: true,
                  name: true,
                  description: true
                }
              }
            }
          }
        }
      });
      
      if (!userDetail) {
        set.status = 401;
        return unauthorized('用户不存在');
      }
      
      // 格式化用户组
      const groups = userDetail.groups.map(g => ({
        id: g.group.id,
        name: g.group.name,
        description: g.group.description
      }));
      
      return success({
        id: userDetail.id,
        username: userDetail.username,
        nickname: userDetail.nickname,
        email: userDetail.email,
        realName: userDetail.realName,
        avatar: userDetail.avatar,
        phone: userDetail.phone,
        gender: userDetail.gender,
        birthday: userDetail.birthday,
        lastLoginTime: userDetail.lastLoginTime,
        loginCount: userDetail.loginCount,
        groups
      }, '获取用户信息成功');
    } catch (error) {
      console.error('获取用户信息失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取用户信息失败' };
    }
  })
  
  // 修改用户密码
  .post('/change-password', async ({ body, bearer, jwt, set, headers }) => {
    if (!bearer) {
      set.status = 401;
      return unauthorized();
    }
    
    // 验证令牌
    const user = await jwt.verify(bearer);
    if (!user || user.isAdmin) {
      set.status = 401;
      return unauthorized('无效的用户令牌');
    }
    
    const result = await changeUserPassword(
      user.id, 
      body.oldPassword, 
      body.newPassword
    );
    
    if (!result) {
      set.status = 400;
      return badRequest('原密码错误');
    }
    
    // 记录修改密码日志
    console.log(`用户修改密码: ${user.username} (ID: ${user.id}), IP: ${headers['x-forwarded-for'] || 'unknown'}`);
    
    return success(null, '密码修改成功');
  }, {
    body: changePasswordSchema,
  })
  
  // 获取验证码
  .get('/captcha', async ({ set }) => {
    try {
      // 生成验证码ID
      const captchaId = generateRandomString(32);
      
      // 生成4位数字验证码
      const captchaText = generateCaptchaText(4, 'number');
      
      // 生成验证码图像
      const captchaImage = generateCaptchaImage(captchaText);
      
      // 存储验证码文本到Redis
      if (redisClient) {
        try {
          await redisClient.set(`${securityConfig.captcha.redisKeyPrefix}user:${captchaId}`, captchaText, {
            EX: securityConfig.captcha.expiry,
          });
        } catch (error) {
          console.error('Redis存储验证码失败:', error);
          // 即使存储失败也继续返回验证码
        }
      }
      
      return success({
        captchaId,
        captchaImage, // 返回Base64编码的图像
      }, '验证码获取成功');
    } catch (error) {
      console.error('获取验证码失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取验证码失败，请稍后重试' };
    }
  });