import { PrismaClient } from '@prisma/client';
import * as crypto from 'crypto';

// 创建Prisma客户端
const prisma = new PrismaClient();

// 哈希密码函数
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(
    password,
    salt,
    10000,
    64,
    'sha512'
  ).toString('hex');
  
  return `pbkdf2:sha512:10000:${salt}:${hash}`;
}

// 创建默认角色
async function createDefaultRoles() {
  console.log('正在创建默认角色...');
  
  // 创建超级管理员角色
  const superAdmin = await prisma.adminRole.upsert({
    where: { code: 'superadmin' },
    update: {},
    create: {
      name: '超级管理员',
      code: 'superadmin',
      description: '拥有系统最高权限',
      status: 1
    }
  });
  
  // 创建普通管理员角色
  const admin = await prisma.adminRole.upsert({
    where: { code: 'admin' },
    update: {},
    create: {
      name: '普通管理员',
      code: 'admin',
      description: '拥有大部分系统权限',
      status: 1
    }
  });
  
  // 创建内容管理角色
  const content = await prisma.adminRole.upsert({
    where: { code: 'content' },
    update: {},
    create: {
      name: '内容管理员',
      code: 'content',
      description: '只能管理内容',
      status: 1
    }
  });
  
  console.log('默认角色创建成功');
  return { superAdmin, admin, content };
}

// 创建默认用户组
async function createDefaultGroups() {
  console.log('正在创建默认用户组...');
  
  // 创建VIP用户组
  const vip = await prisma.userGroup.upsert({
    where: { code: 'vip' },
    update: {},
    create: {
      name: 'VIP会员',
      code: 'vip',
      description: 'VIP会员用户组',
      status: 1
    }
  });
  
  // 创建普通用户组
  const normal = await prisma.userGroup.upsert({
    where: { code: 'normal' },
    update: {},
    create: {
      name: '普通用户',
      code: 'normal',
      description: '普通用户组',
      status: 1
    }
  });
  
  console.log('默认用户组创建成功');
  return { vip, normal };
}

// 创建默认管理员账号
async function createDefaultAdmin(superAdminRole: any) {
  console.log('正在创建默认超级管理员账号...');
  
  try {
    // 检查是否已存在admin账号
    const existingAdmin = await prisma.admin.findUnique({
      where: { username: 'admin' }
    });
    
    if (existingAdmin) {
      console.log('超级管理员账号已存在，跳过创建');
      return existingAdmin;
    }
    
    // 创建管理员账号
    const admin = await prisma.admin.create({
      data: {
        username: 'admin',
        password: hashPassword('admin123'),
        realName: '系统管理员',
        email: 'admin@example.com',
        status: 1,
        roles: {
          create: {
            roleId: superAdminRole.id
          }
        }
      }
    });
    
    console.log('默认超级管理员账号创建成功');
    console.log('用户名: admin');
    console.log('密码: admin123');
    
    return admin;
  } catch (error) {
    console.error('创建默认管理员账号失败:', error);
    throw error;
  }
}

// 初始化管理员账号
async function init() {
  try {
    console.log('开始初始化系统默认数据...');
    
    // 创建默认角色
    const roles = await createDefaultRoles();
    
    // 创建默认用户组
    const groups = await createDefaultGroups();
    
    // 创建默认超级管理员
    await createDefaultAdmin(roles.superAdmin);
    
    console.log('系统初始化完成！');
  } catch (error) {
    console.error('系统初始化失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行初始化
init();