import { prisma, redisClient } from '../../common/config/database';
import { hashPassword, verifyPassword } from '../../common/utils/crypto';
import logger from '../../common/utils/logger';
import { RegisterRequest } from '../../common/types/auth';

// 内存中的令牌黑名单（当Redis不可用时使用）
const tokenBlacklist = new Map<string, number>();

/**
 * 根据用户名查询用户
 * @param username 用户名
 * @returns 用户对象或null
 */
export const findUserByUsername = async (username: string) => {
  return prisma.user.findUnique({
    where: { username },
    include: {
      groups: {
        include: {
          group: true,
        },
      },
    },
  });
};

/**
 * 用户登录
 * @param username 用户名
 * @param password 密码
 * @returns 登录结果
 */
export const userLogin = async (
  username: string,
  password: string,
  jwtSign: (payload: any) => Promise<string>,
  refreshJwtSign: (payload: any) => Promise<string>
) => {
  try {
    // 查找用户
    const user = await findUserByUsername(username);

    // 用户不存在或密码错误
    if (!user || !verifyPassword(password, user.password)) {
      return null;
    }

    // 检查用户状态
    if (user.status !== 1) {
      return { error: '账户已被禁用' };
    }

    // 获取用户组
    const groups = user.groups.map((ug) => ug.group.name);

    // 生成JWT载荷
    const jwtPayload = {
      id: user.id,
      username: user.username,
      groups,
      isAdmin: false,
    };

    // 生成访问令牌和刷新令牌
    const token = await jwtSign(jwtPayload);
    const refreshToken = await refreshJwtSign({
      id: user.id,
      username: user.username,
      isAdmin: false,
    });

    // 更新登录信息
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginTime: new Date(),
        loginCount: { increment: 1 },
      },
    });

    // 记录登录日志
    logger.info(`User ${user.username} logged in`);

    return {
      token,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        email: user.email,
        avatar: user.avatar,
        groups,
      },
    };
  } catch (error) {
    logger.error(`User login error: ${error}`);
    throw error;
  }
};

/**
 * 用户注册
 * @param data 注册数据
 * @returns 注册结果
 */
export const userRegister = async (data: RegisterRequest) => {
  try {
    const { username, password, email, nickname, realName } = data;
    
    // 检查用户名是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return { error: '用户名已存在' };
    }

    // 检查邮箱是否已存在
    if (email) {
      const existingEmail = await prisma.user.findUnique({
        where: { email },
      });

      if (existingEmail) {
        return { error: '邮箱已存在' };
      }
    }

    // 创建新用户
    const hashedPassword = hashPassword(password);
    
    const newUser = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        email,
        nickname: nickname || username,
        realName,
      },
    });

    // 默认分配到普通用户组
    const defaultGroup = await prisma.userGroup.findFirst({
      where: { name: '普通用户' },
    });

    if (defaultGroup) {
      await prisma.userGroupRelation.create({
        data: {
          userId: newUser.id,
          groupId: defaultGroup.id,
        },
      });
    } else {
      // 如果没有默认用户组，则创建一个
      const newGroup = await prisma.userGroup.create({
        data: {
          name: '普通用户',
          description: '系统默认用户组',
          status: 1,
        },
      });

      await prisma.userGroupRelation.create({
        data: {
          userId: newUser.id,
          groupId: newGroup.id,
        },
      });
    }

    return newUser;
  } catch (error) {
    logger.error(`User register error: ${error}`);
    return { error: '注册失败，请稍后重试' };
  }
};

/**
 * 刷新用户Token
 * @param refreshToken 刷新令牌
 * @returns 新的访问令牌
 */
export const refreshUserToken = async (
  refreshToken: string,
  jwtVerify: (token: string) => Promise<any>,
  jwtSign: (payload: any) => Promise<string>
) => {
  try {
    // 验证刷新令牌
    const decoded = await jwtVerify(refreshToken);
    
    if (!decoded || decoded.isAdmin) {
      return null;
    }

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        groups: {
          include: {
            group: true,
          },
        },
      },
    });

    if (!user || user.status !== 1) {
      return null;
    }

    // 获取用户组
    const groups = user.groups.map((ug) => ug.group.name);

    // 生成新的访问令牌
    const jwtPayload = {
      id: user.id,
      username: user.username,
      groups,
      isAdmin: false,
    };

    const token = await jwtSign(jwtPayload);

    return { token };
  } catch (error) {
    logger.error(`Refresh user token error: ${error}`);
    return null;
  }
};

/**
 * 用户登出
 * @param userId 用户ID
 * @param token 访问令牌
 * @returns 是否成功
 */
export const userLogout = async (userId: number, token: string) => {
  try {
    // 将令牌加入黑名单，过期时间设置为JWT的过期时间
    try {
      if (redisClient && redisClient.isReady) {
        const blacklistKey = `token:user:blacklist:${token}`;
        await redisClient.set(blacklistKey, '1');
        await redisClient.expire(blacklistKey, 7200); // 2小时，与JWT过期时间相同
      } else {
        // 如果Redis不可用，使用内存黑名单
        tokenBlacklist.set(token, Date.now() + 7200000); // 2小时后过期
        
        // 清理过期的令牌
        for (const [key, expiry] of tokenBlacklist.entries()) {
          if (expiry < Date.now()) {
            tokenBlacklist.delete(key);
          }
        }
      }
    } catch (error) {
      logger.error(`Failed to blacklist user token: ${error}`);
      // 失败时也尝试使用内存黑名单
      tokenBlacklist.set(token, Date.now() + 7200000);
    }
    
    // 记录退出日志
    logger.info(`User ID ${userId} logged out`);
    
    return true;
  } catch (error) {
    logger.error(`User logout error: ${error}`);
    return false;
  }
};

/**
 * 检查令牌是否在黑名单中
 * @param token 令牌
 * @returns 是否在黑名单中
 */
export const isUserTokenBlacklisted = async (token: string) => {
  try {
    // 首先检查内存黑名单
    if (tokenBlacklist.has(token)) {
      const expiry = tokenBlacklist.get(token);
      if (expiry && expiry > Date.now()) {
        return true;
      }
      // 过期的令牌，从黑名单中删除
      tokenBlacklist.delete(token);
    }
    
    // 然后检查Redis黑名单
    if (redisClient && redisClient.isReady) {
      try {
        const blacklistKey = `token:user:blacklist:${token}`;
        const result = await redisClient.get(blacklistKey);
        return result !== null;
      } catch (error) {
        logger.error(`Redis blacklist check error: ${error}`);
        return false;
      }
    }
    
    return false;
  } catch (error) {
    logger.error(`Check user blacklist error: ${error}`);
    return false;
  }
};

/**
 * 获取用户权限
 * @param userId 用户ID
 * @returns 权限码列表
 */
export const getUserPermissions = async (userId: number) => {
  try {
    // 实际项目中，这里应该根据用户组或角色获取用户权限
    // 这里简化处理，返回一个固定的权限列表
    return ['user:info', 'user:profile', 'user:password'];
  } catch (error) {
    logger.error(`Get user permissions error: ${error}`);
    return [];
  }
};

/**
 * 修改用户密码
 * @param userId 用户ID
 * @param oldPassword 旧密码
 * @param newPassword 新密码
 * @returns 是否成功
 */
export const changeUserPassword = async (
  userId: number,
  oldPassword: string,
  newPassword: string
) => {
  try {
    // 获取用户
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return false;
    }

    // 验证旧密码
    if (!verifyPassword(oldPassword, user.password)) {
      return false;
    }

    // 更新密码
    const hashedPassword = hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return true;
  } catch (error) {
    logger.error(`Change user password error: ${error}`);
    return false;
  }
};