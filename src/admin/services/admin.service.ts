import { prisma } from '../../common/config/database';
import { hashPassword } from '../../common/utils/crypto';
import logger from '../../common/utils/logger';
import { getAdminPermissions } from './auth.service';

// 管理员列表查询参数接口
export interface AdminQuery {
  page: number;
  pageSize: number;
  username?: string;
  status?: number;
  roleId?: number;
}

/**
 * 获取管理员列表
 * @param query 查询参数
 * @returns 管理员列表和分页信息
 */
export const getAdminList = async (query: AdminQuery) => {
  try {
    const { page, pageSize, username, status, roleId } = query;
    const skip = (page - 1) * pageSize;
    
    // 构建查询条件
    const where: any = {};
    if (username) {
      where.username = {
        contains: username
      };
    }
    if (status !== undefined) {
      where.status = status;
    }
    
    // 角色过滤
    let roleFilter = {};
    if (roleId) {
      roleFilter = {
        some: {
          roleId: roleId
        }
      };
    }
    
    // 查询数据并统计总数
    const [total, admins] = await Promise.all([
      prisma.admin.count({
        where: {
          ...where,
          roles: roleFilter
        }
      }),
      prisma.admin.findMany({
        where: {
          ...where,
          roles: roleFilter
        },
        select: {
          id: true,
          username: true,
          realName: true,
          email: true,
          phone: true,
          avatar: true,
          status: true,
          remark: true,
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
        },
        skip,
        take: pageSize,
        orderBy: {
          id: 'asc'
        }
      })
    ]);
    
    // 处理角色数据
    const formattedAdmins = admins.map(admin => ({
      ...admin,
      roles: admin.roles.map(r => ({
        id: r.role.id,
        name: r.role.name,
        code: r.role.code
      })),
      password: undefined // 移除密码字段
    }));
    
    return {
      list: formattedAdmins,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  } catch (error) {
    logger.error(`Get admin list error: ${error}`);
    throw error;
  }
};

/**
 * 获取管理员详情
 * @param id 管理员ID
 * @returns 管理员详情
 */
export const getAdminDetail = async (id: number) => {
  try {
    const admin = await prisma.admin.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        realName: true,
        email: true,
        phone: true,
        avatar: true,
        status: true,
        remark: true,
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
    
    if (!admin) {
      return null;
    }
    
    // 处理角色数据
    return {
      ...admin,
      roles: admin.roles.map(r => ({
        id: r.role.id,
        name: r.role.name,
        code: r.role.code
      }))
    };
  } catch (error) {
    logger.error(`Get admin detail error: ${error}`);
    throw error;
  }
};

/**
 * 创建管理员
 * @param data 管理员数据
 * @returns 创建结果
 */
export const createAdmin = async (data: any) => {
  try {
    // 检查用户名是否已存在
    const existingAdmin = await prisma.admin.findUnique({
      where: { username: data.username }
    });
    
    if (existingAdmin) {
      return { error: '用户名已存在' };
    }
    
    // 生成密码哈希
    const hashedPassword = hashPassword(data.password);
    
    // 创建事务
    return await prisma.$transaction(async (tx) => {
      // 创建管理员
      const admin = await tx.admin.create({
        data: {
          username: data.username,
          password: hashedPassword,
          realName: data.realName,
          email: data.email,
          phone: data.phone,
          status: data.status !== undefined ? data.status : 1,
          remark: data.remark
        }
      });
      
      // 分配角色
      if (data.roleIds && data.roleIds.length > 0) {
        await Promise.all(
          data.roleIds.map((roleId: number) =>
            tx.adminRoleRelation.create({
              data: {
                adminId: admin.id,
                roleId: roleId
              }
            })
          )
        );
      }
      
      // 返回结果
      return {
        id: admin.id,
        username: admin.username
      };
    });
  } catch (error) {
    logger.error(`Create admin error: ${error}`);
    throw error;
  }
};

/**
 * 更新管理员
 * @param id 管理员ID
 * @param data 管理员数据
 * @returns 更新结果
 */
export const updateAdmin = async (id: number, data: any) => {
  try {
    // 检查管理员是否存在
    const admin = await prisma.admin.findUnique({
      where: { id }
    });
    
    if (!admin) {
      return { error: '管理员不存在' };
    }
    
    // 创建事务
    return await prisma.$transaction(async (tx) => {
      // 更新管理员基本信息
      await tx.admin.update({
        where: { id },
        data: {
          realName: data.realName,
          email: data.email,
          phone: data.phone,
          status: data.status,
          remark: data.remark
        }
      });
      
      // 更新角色
      if (data.roleIds) {
        // 先删除现有角色
        await tx.adminRoleRelation.deleteMany({
          where: { adminId: id }
        });
        
        // 添加新角色
        if (data.roleIds.length > 0) {
          await Promise.all(
            data.roleIds.map((roleId: number) =>
              tx.adminRoleRelation.create({
                data: {
                  adminId: id,
                  roleId: roleId
                }
              })
            )
          );
        }
      }
      
      return { success: true };
    });
  } catch (error) {
    logger.error(`Update admin error: ${error}`);
    throw error;
  }
};

/**
 * 删除管理员
 * @param id 管理员ID
 * @returns 是否成功
 */
export const deleteAdmin = async (id: number) => {
  try {
    // 检查是否是超级管理员（ID=1）
    if (id === 1) {
      return false; // 不允许删除超级管理员
    }
    
    // 创建事务
    return await prisma.$transaction(async (tx) => {
      // 删除管理员角色关系
      await tx.adminRoleRelation.deleteMany({
        where: { adminId: id }
      });
      
      // 删除管理员
      await tx.admin.delete({
        where: { id }
      });
      
      return true;
    });
  } catch (error) {
    logger.error(`Delete admin error: ${error}`);
    return false;
  }
};

/**
 * 获取当前管理员的个人资料
 * @param id 管理员ID
 * @returns 管理员个人资料
 */
export const getMyProfile = async (id: number) => {
  try {
    const admin = await prisma.admin.findUnique({
      where: { id },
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
    
    if (!admin) {
      return null;
    }
    
    // 获取权限
    const permissions = await getAdminPermissions(id);
    
    // 处理角色数据
    return {
      ...admin,
      roles: admin.roles.map(r => ({
        id: r.role.id,
        name: r.role.name,
        code: r.role.code
      })),
      permissions
    };
  } catch (error) {
    logger.error(`Get my profile error: ${error}`);
    throw error;
  }
};

/**
 * 更新当前管理员的个人资料
 * @param id 管理员ID
 * @param data 个人资料数据
 * @returns 更新结果
 */
export const updateMyProfile = async (id: number, data: any) => {
  try {
    // 检查管理员是否存在
    const admin = await prisma.admin.findUnique({
      where: { id }
    });
    
    if (!admin) {
      return { error: '管理员不存在' };
    }
    
    // 更新个人信息
    await prisma.admin.update({
      where: { id },
      data: {
        realName: data.realName,
        email: data.email,
        phone: data.phone,
        avatar: data.avatar
      }
    });
    
    return { success: true };
  } catch (error) {
    logger.error(`Update my profile error: ${error}`);
    throw error;
  }
};