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
import { redisClient, prisma } from '../../common/config/database';
import { generateRandomString } from '../../common/utils/crypto';
import { generateCaptchaImage, generateCaptchaText } from '../../common/utils/captcha';
import { jwtConfig, refreshJwtConfig, securityConfig } from '../../common/config';
import { getConfig } from '../../common/utils/config';

// 管理员认证控制器
export const adminAuthController = new Elysia({ prefix: '/auth' })
  .use(jwt(jwtConfig))
  .use(jwt(refreshJwtConfig))
  .use(bearer())
  
  // 管理员登录
  .post('/login', async ({ body, jwt, refreshJwt, set, headers }) => {
    try {
      const { username, password, captcha, captchaId } = body;
      
      // 检查是否启用了后台验证码
      const captchaEnabled = await getConfig('captcha.admin.enabled', false);
      
      if (captchaEnabled) {
        // 验证码校验
        if (!captcha || !captchaId) {
          set.status = 400;
          return badRequest('请提供验证码');
        }
        
        // 从Redis获取验证码
        if (redisClient) {
          try {
            const redisKey = `${await getConfig('captcha.redis.prefix', 'captcha:')}admin:${captchaId}`;
            const storedCaptcha = await redisClient.get(redisKey);
            
            if (!storedCaptcha || storedCaptcha !== captcha) {
              set.status = 400;
              return badRequest('验证码错误或已过期');
            }
            
            // 验证成功后删除验证码
            await redisClient.del(redisKey);
          } catch (error) {
            console.warn('验证码验证失败:', error);
            set.status = 400;
            return badRequest('验证码验证失败');
          }
        } else {
          // Redis不可用时的处理
          console.warn('Redis不可用，跳过验证码验证');
        }
      }
      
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
    } catch (error) {
      console.error('管理员登录失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '登录失败，请稍后重试' };
    }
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
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
      const result = await adminLogout(userId, bearer);
      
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
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
      
      // 从数据库获取管理员完整信息
      const adminDetails = await prisma.admin.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          realName: true,
          email: true,
          phone: true,
          avatar: true,
          status: true,
          lastLoginTime: true,
          loginCount: true,
          createdAt: true,
          updatedAt: true,
          roles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                  code: true
                }
              }
            }
          }
        }
      });
      
      if (!adminDetails) {
        set.status = 404;
        return { code: 404, data: null, msg: '管理员不存在' };
      }
      
      // 获取管理员权限
      const permissions = await getAdminPermissions(userId);
      
      // 处理角色数据
      const roles = adminDetails.roles.map(r => ({
        id: r.role.id,
        name: r.role.name,
        code: r.role.code
      }));
      
      // 返回管理员详细信息
      return success({
        id: adminDetails.id,
        username: adminDetails.username,
        realName: adminDetails.realName,
        email: adminDetails.email,
        phone: adminDetails.phone,
        avatar: adminDetails.avatar,
        status: adminDetails.status,
        lastLoginTime: adminDetails.lastLoginTime,
        loginCount: adminDetails.loginCount,
        createdAt: adminDetails.createdAt,
        updatedAt: adminDetails.updatedAt,
        roles: roles,
        roleNames: roles.map(r => r.name),
        roleCodes: roles.map(r => r.code),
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
    
    const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
    const result = await changeAdminPassword(
      userId, 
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
    try {
      // 检查是否启用了后台验证码
      const captchaEnabled = await getConfig('captcha.admin.enabled', false);
      
      if (!captchaEnabled) {
        set.status = 400;
        return badRequest('后台验证码功能未启用');
      }
      
      // 从数据库获取验证码配置
      const captchaLength = await getConfig('captcha.length', 4);
      const captchaType = await getConfig('captcha.type', 'number');
      const captchaExpiry = await getConfig('captcha.expiry', 300);
      const redisPrefix = await getConfig('captcha.redis.prefix', 'captcha:');
      
      // 生成验证码ID
      const captchaId = generateRandomString(32);
      
      // 生成验证码文本
      const captchaText = generateCaptchaText(captchaLength, captchaType);
      
      // 生成验证码图像
      const captchaImage = generateCaptchaImage(captchaText);
      
      // 存储验证码文本到Redis
      if (redisClient) {
        try {
          await redisClient.set(`${redisPrefix}admin:${captchaId}`, captchaText, {
            EX: captchaExpiry,
          });
        } catch (error) {
          console.error('Redis存储验证码失败:', error);
          // 即使存储失败也继续返回验证码
        }
      } else {
        console.warn('Redis不可用，验证码无法正常工作');
      }
      
      return success({
        captchaId,
        captchaImage, // 返回Base64编码的图像
        enabled: captchaEnabled,
      }, '验证码获取成功');
    } catch (error) {
      console.error('获取验证码失败:', error);
      set.status = 500;
      return { code: 500, data: null, msg: '获取验证码失败，请稍后重试' };
    }
  });