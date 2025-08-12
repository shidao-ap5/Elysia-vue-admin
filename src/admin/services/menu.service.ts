import { prisma } from '../../common/config/database';
import logger from '../../common/utils/logger';
import { getAdminPermissions } from './auth.service';

// 菜单查询参数接口
export interface MenuQuery {
  page: number;
  pageSize: number;
  name?: string;
  status?: number;
}

/**
 * 获取管理员的菜单路由
 * @param adminId 管理员ID
 * @returns 菜单路由数据，用于前端动态路由
 */
export const getMenuRoutes = async (adminId: number) => {
  try {
    // 获取管理员权限
    const permissions = await getAdminPermissions(adminId);
    
    // 超级管理员获取所有菜单
    const isAdmin = await prisma.admin.findUnique({
      where: { id: adminId },
      include: {
        roles: {
          include: {
            role: true
          }
        }
      }
    }).then(admin => {
      if (!admin) return false;
      return admin.roles.some(r => r.role.code === 'super_admin');
    });

    // 查询菜单
    let menus;
    if (isAdmin) {
      // 超级管理员可以访问所有菜单
      menus = await prisma.adminMenu.findMany({
        where: {
          status: 1, // 只获取启用的菜单
          hidden: false // 只获取非隐藏的菜单
        },
        orderBy: [
          { sort: 'asc' },
          { id: 'asc' }
        ]
      });
    } else {
      // 根据权限过滤菜单
      menus = await prisma.adminMenu.findMany({
        where: {
          status: 1, // 只获取启用的菜单
          hidden: false, // 只获取非隐藏的菜单
          OR: [
            { permission: null }, // 没有权限要求的菜单
            { permission: '' }, // 空权限的菜单
            { permission: { in: permissions } } // 有权限的菜单
          ]
        },
        orderBy: [
          { sort: 'asc' },
          { id: 'asc' }
        ]
      });
    }

    // 构建菜单树
    const routeTree = buildMenuTree(menus);
    return routeTree;
    
  } catch (error) {
    logger.error(`Get menu routes error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};

/**
 * 构建菜单树形结构
 * @param menus 菜单列表
 * @param parentId 父级ID
 * @returns 树形结构的菜单
 */
export const buildMenuTree = (menus: any[], parentId = 0) => {
  const result: any[] = [];
  
  menus.filter(menu => menu.parentId === parentId).forEach(menu => {
    // 转换为前端路由格式
    const routeItem: any = {
      path: menu.path,
      name: menu.name,
      meta: {
        title: menu.title,
        icon: menu.icon,
        hidden: menu.hidden === 1,
        keepAlive: menu.keepAlive === 1,
        sort: menu.sort
      }
    };
    
    // 设置组件
    if (menu.component) {
      routeItem.component = menu.component;
    }
    
    // 设置重定向
    if (menu.redirect) {
      routeItem.redirect = menu.redirect;
    }
    
    // 递归获取子菜单
    const children = buildMenuTree(menus, menu.id);
    if (children.length > 0) {
      routeItem.children = children;
    }
    
    result.push(routeItem);
  });
  
  return result;
};

/**
 * 获取菜单列表（带分页和筛选）
 * @param query 查询参数
 * @returns 菜单列表和分页信息
 */
export const getMenuList = async (query: MenuQuery) => {
  try {
    const { page, pageSize, name, status } = query;
    const skip = (page - 1) * pageSize;
    
    // 构建查询条件
    const where: any = {};
    if (name) {
      where.OR = [
        { name: { contains: name } },
        { title: { contains: name } }
      ];
    }
    if (status !== undefined) {
      where.status = status;
    }
    
    // 查询数据并统计总数
    const [total, menus] = await Promise.all([
      prisma.adminMenu.count({ where }),
      prisma.adminMenu.findMany({
        where,
        orderBy: [
          { parentId: 'asc' },
          { sort: 'asc' },
          { id: 'asc' }
        ],
        skip,
        take: pageSize
      })
    ]);
    
    return {
      list: menus,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  } catch (error) {
    logger.error(`Get menu list error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};

/**
 * 获取所有菜单（用于下拉树形选择等）
 * @returns 所有菜单数据
 */
export const getAllMenus = async () => {
  try {
    const menus = await prisma.adminMenu.findMany({
      orderBy: [
        { parentId: 'asc' },
        { sort: 'asc' },
        { id: 'asc' }
      ]
    });
    
    // 构建树形结构
    return formatMenuTree(menus);
  } catch (error) {
    logger.error(`Get all menus error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};

/**
 * 格式化菜单为树形结构（用于前端显示）
 * @param menus 菜单列表
 * @param parentId 父菜单ID
 * @returns 树形结构的菜单数据
 */
export const formatMenuTree = (menus: any[], parentId = 0) => {
  return menus
    .filter(menu => menu.parentId === parentId)
    .map(menu => {
      const children = formatMenuTree(menus, menu.id);
      return {
        ...menu,
        children: children.length > 0 ? children : undefined
      };
    });
};

/**
 * 获取菜单详情
 * @param id 菜单ID
 * @returns 菜单详情
 */
export const getMenuDetail = async (id: number) => {
  try {
    return await prisma.adminMenu.findUnique({
      where: { id }
    });
  } catch (error) {
    logger.error(`Get menu detail error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};

/**
 * 创建菜单
 * @param data 菜单数据
 * @returns 创建结果
 */
export const createMenu = async (data: any) => {
  try {
    // 如果有父菜单，检查父菜单是否存在
    if (data.parentId > 0) {
      const parentMenu = await prisma.adminMenu.findUnique({
        where: { id: data.parentId }
      });
      
      if (!parentMenu) {
        return { error: '父菜单不存在' };
      }
    }
    
    // 如果设置了路径，检查路径是否唯一
    if (data.path) {
      const existingMenu = await prisma.adminMenu.findFirst({
        where: { path: data.path }
      });
      
      if (existingMenu) {
        return { error: '菜单路径已存在' };
      }
    }
    
    // 创建菜单
    const menu = await prisma.adminMenu.create({
      data: {
        parentId: data.parentId || 0,
        name: data.name,
        title: data.title,
        path: data.path || '',
        component: data.component || '',
        redirect: data.redirect || '',
        icon: data.icon || '',
        permission: data.permission || '',
        sort: data.sort || 0,
        hidden: Boolean(data.hidden || 0),
        alwaysShow: Boolean(data.alwaysShow || 0),
        keepAlive: Boolean(data.keepAlive || 0),
        target: data.target || '_self',
        status: data.status !== undefined ? data.status : 1
      }
    });
    
    return {
      id: menu.id
    };
  } catch (error) {
    logger.error(`Create menu error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};

/**
 * 更新菜单
 * @param id 菜单ID
 * @param data 菜单数据
 * @returns 更新结果
 */
export const updateMenu = async (id: number, data: any) => {
  try {
    // 检查菜单是否存在
    const existingMenu = await prisma.adminMenu.findUnique({
      where: { id }
    });
    
    if (!existingMenu) {
      return { error: '菜单不存在' };
    }
    
    // 不能将自己设置为自己的父菜单
    if (data.parentId === id) {
      return { error: '不能将菜单设置为自己的父菜单' };
    }
    
    // 检查是否会导致循环引用
    if (data.parentId > 0) {
      const parentMenu = await prisma.adminMenu.findUnique({
        where: { id: data.parentId }
      });
      
      if (!parentMenu) {
        return { error: '父菜单不存在' };
      }
      
      // 检查选择的父菜单是否是当前菜单的子菜单（防止循环引用）
      const isChildMenu = await checkIsChildMenu(id, data.parentId);
      if (isChildMenu) {
        return { error: '不能选择子菜单作为父菜单' };
      }
    }
    
    // 如果路径变更，检查新路径是否唯一
    if (data.path && data.path !== existingMenu.path) {
      const pathExists = await prisma.adminMenu.findFirst({
        where: {
          path: data.path,
          id: { not: id }
        }
      });
      
      if (pathExists) {
        return { error: '菜单路径已存在' };
      }
    }
    
    // 更新菜单
    await prisma.adminMenu.update({
      where: { id },
      data: {
        parentId: data.parentId,
        name: data.name,
        title: data.title,
        path: data.path,
        component: data.component,
        redirect: data.redirect,
        icon: data.icon,
        permission: data.permission,
        sort: data.sort,
        hidden: data.hidden !== undefined ? Boolean(data.hidden) : undefined,
        alwaysShow: data.alwaysShow !== undefined ? Boolean(data.alwaysShow) : undefined,
        keepAlive: data.keepAlive !== undefined ? Boolean(data.keepAlive) : undefined,
        target: data.target,
        status: data.status
      }
    });
    
    return { success: true };
  } catch (error) {
    logger.error(`Update menu error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};

/**
 * 检查是否是子菜单，用于防止循环引用
 * @param menuId 当前菜单ID
 * @param parentId 要检查的父菜单ID
 */
const checkIsChildMenu = async (menuId: number, parentId: number): Promise<boolean> => {
  if (menuId === parentId) return true;
  
  const childMenus = await prisma.adminMenu.findMany({
    where: { parentId: menuId }
  });
  
  if (childMenus.length === 0) return false;
  
  for (const childMenu of childMenus) {
    if (childMenu.id === parentId) return true;
    const isChild = await checkIsChildMenu(childMenu.id, parentId);
    if (isChild) return true;
  }
  
  return false;
};

/**
 * 删除菜单
 * @param id 菜单ID
 * @returns 删除结果
 */
export const deleteMenu = async (id: number) => {
  try {
    // 检查是否有子菜单
    const childMenus = await prisma.adminMenu.findMany({
      where: { parentId: id }
    });
    
    if (childMenus.length > 0) {
      return { error: '该菜单下有子菜单，请先删除子菜单' };
    }
    
    // 删除菜单
    await prisma.adminMenu.delete({
      where: { id }
    });
    
    return { success: true };
  } catch (error) {
    logger.error(`Delete menu error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};

/**
 * 更新菜单状态
 * @param id 菜单ID
 * @param status 菜单状态（0：禁用，1：启用）
 * @returns 更新结果
 */
export const updateMenuStatus = async (id: number, status: number) => {
  try {
    // 检查菜单是否存在
    const menu = await prisma.adminMenu.findUnique({
      where: { id }
    });
    
    if (!menu) {
      return { error: '菜单不存在' };
    }
    
    // 更新菜单状态
    await prisma.adminMenu.update({
      where: { id },
      data: { status }
    });
    
    return { success: true };
  } catch (error) {
    logger.error(`Update menu status error: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
};