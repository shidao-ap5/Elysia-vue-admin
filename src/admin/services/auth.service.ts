import { prisma, redisClient } from '../../common/config/database';
import { hashPassword, verifyPassword } from '../../common/utils/crypto';
import logger from '../../common/utils/logger';

// 内存中的令牌黑名单（当Redis不可用时使用）
const tokenBlacklist = new Map<string, number>();

/**
 * 根据用户名查询管理员
 * @param username 用户名
 * @returns 管理员对象或null
 */
export const findAdminByUsername = async (username: string) => {
  return prisma.admin.findUnique({
    where: { username },
    include: {
      roles: {
        include: {
          role: true,
        },
      },
    },
  });
};

/**
 * 管理员登录
 * @param username 用户名
 * @param password 密码
 * @returns 登录结果
 */
export const adminLogin = async (
  username: string,
  password: string,
  jwtSign: (payload: any) => Promise<string>,
  refreshJwtSign: (payload: any) => Promise<string>
) => {
  try {
    // 查找管理员
    const admin = await findAdminByUsername(username);

    // 管理员不存在或密码错误
    if (!admin || !verifyPassword(password, admin.password)) {
      return null;
    }

    // 检查管理员状态
    if (admin.status !== 1) {
      return { error: '账户已被禁用' };
    }

    // 获取管理员角色
    const roles = admin.roles.map((ur) => ur.role.code);

    // 获取管理员权限
    const permissions = await getAdminPermissions(admin.id);

    // 生成JWT载荷
    const jwtPayload = {
      id: admin.id,
      username: admin.username,
      roles,
      isAdmin: true,
    };

    // 生成访问令牌和刷新令牌
    const token = await jwtSign(jwtPayload);
    const refreshToken = await refreshJwtSign({
      id: admin.id,
      username: admin.username,
      isAdmin: true,
    });

    // 更新登录信息
    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        lastLoginTime: new Date(),
        loginCount: { increment: 1 },
      },
    });

    // 记录登录日志
    logger.info(`Admin ${admin.username} logged in`);

    return {
      token,
      refreshToken,
      user: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        realName: admin.realName,
        avatar: admin.avatar,
        roles,
        permissions,
        isAdmin: true
      },
    };
  } catch (error) {
    logger.error(`Admin login error: ${error}`);
    throw error;
  }
};

/**
 * 刷新管理员Token
 * @param refreshToken 刷新令牌
 * @returns 新的访问令牌
 */
export const refreshAdminToken = async (
  refreshToken: string,
  jwtVerify: (token: string) => Promise<any>,
  jwtSign: (payload: any) => Promise<string>
) => {
  try {
    // 验证刷新令牌
    const decoded = await jwtVerify(refreshToken);
    
    if (!decoded || !decoded.isAdmin) {
      return null;
    }

    // 查找管理员
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.id },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!admin || admin.status !== 1) {
      return null;
    }

    // 获取管理员角色
    const roles = admin.roles.map((ur) => ur.role.code);

    // 生成新的访问令牌
    const jwtPayload = {
      id: admin.id,
      username: admin.username,
      roles,
      isAdmin: true,
    };

    const token = await jwtSign(jwtPayload);

    return { token };
  } catch (error) {
    logger.error(`Refresh admin token error: ${error}`);
    return null;
  }
};

/**
 * 管理员登出
 * @param adminId 管理员ID
 * @param token 访问令牌
 * @returns 是否成功
 */
export const adminLogout = async (adminId: number, token: string) => {
  try {
    // 将令牌加入黑名单，过期时间设置为JWT的过期时间
    try {
      if (redisClient && redisClient.isReady) {
        const blacklistKey = `token:admin:blacklist:${token}`;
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
      logger.error(`Failed to blacklist admin token: ${error}`);
      // 失败时也尝试使用内存黑名单
      tokenBlacklist.set(token, Date.now() + 7200000);
    }
    
    // 记录退出日志
    logger.info(`Admin ID ${adminId} logged out`);
    
    return true;
  } catch (error) {
    logger.error(`Admin logout error: ${error}`);
    return false;
  }
};

/**
 * 获取管理员权限
 * @param adminId 管理员ID
 * @returns 权限码列表
 */
export const getAdminPermissions = async (adminId: number) => {
  try {
    // 获取管理员角色
    const adminRoles = await prisma.adminRoleRelation.findMany({
      where: { adminId },
    });

    const roleIds = adminRoles.map((ur) => ur.roleId);

    // 获取角色权限
    const rolePermissions = await prisma.rolePermissionRelation.findMany({
      where: {
        roleId: { in: roleIds },
      },
      include: {
        permission: true,
      },
    });

    // 提取权限码
    return [...new Set(rolePermissions.map((rp) => rp.permission.code))];
  } catch (error) {
    logger.error(`Get admin permissions error: ${error}`);
    return [];
  }
};

/**
 * 检查令牌是否在黑名单中
 * @param token 令牌
 * @returns 是否在黑名单中
 */
export const isAdminTokenBlacklisted = async (token: string) => {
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
        const blacklistKey = `token:admin:blacklist:${token}`;
        const result = await redisClient.get(blacklistKey);
        return result !== null;
      } catch (error) {
        logger.error(`Redis blacklist check error: ${error}`);
        return false;
      }
    }
    
    return false;
  } catch (error) {
    logger.error(`Check admin blacklist error: ${error}`);
    return false;
  }
};

/**
 * 修改管理员密码
 * @param adminId 管理员ID
 * @param oldPassword 旧密码
 * @param newPassword 新密码
 * @returns 是否成功
 */
export const changeAdminPassword = async (
  adminId: number,
  oldPassword: string,
  newPassword: string
) => {
  try {
    // 获取管理员
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
    });

    if (!admin) {
      return false;
    }

    // 验证旧密码
    if (!verifyPassword(oldPassword, admin.password)) {
      return false;
    }

    // 更新密码
    const hashedPassword = hashPassword(newPassword);
    await prisma.admin.update({
      where: { id: adminId },
      data: { password: hashedPassword },
    });

    return true;
  } catch (error) {
    logger.error(`Change admin password error: ${error}`);
    return false;
  }
};