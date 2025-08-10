-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS `elysia` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE `elysia`;

-- 管理员表
CREATE TABLE IF NOT EXISTS `ely_admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `real_name` varchar(50) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1', -- 1: 启用, 0: 禁用
  `last_login_ip` varchar(50) DEFAULT NULL,
  `last_login_time` datetime DEFAULT NULL,
  `login_count` int NOT NULL DEFAULT '0',
  `remark` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员表';

-- 用户表（前台用户）
CREATE TABLE IF NOT EXISTS `ely_user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nickname` varchar(50) DEFAULT NULL,
  `real_name` varchar(50) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `gender` tinyint DEFAULT '0', -- 0: 未知, 1: 男, 2: 女
  `birthday` date DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1', -- 1: 启用, 0: 禁用
  `last_login_ip` varchar(50) DEFAULT NULL,
  `last_login_time` datetime DEFAULT NULL,
  `login_count` int NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 管理员角色表
CREATE TABLE IF NOT EXISTS `ely_admin_role` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `code` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1', -- 1: 启用, 0: 禁用
  `sort` int NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员角色表';

-- 管理员-角色关联表
CREATE TABLE IF NOT EXISTS `ely_admin_role_relation` (
  `id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `role_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `admin_id_role_id` (`admin_id`,`role_id`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `ely_admin_role_relation_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `ely_admin` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ely_admin_role_relation_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `ely_admin_role` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理员-角色关联表';

-- 管理后台菜单表
CREATE TABLE IF NOT EXISTS `ely_admin_menu` (
  `id` int NOT NULL AUTO_INCREMENT,
  `parent_id` int DEFAULT '0',
  `name` varchar(50) NOT NULL,
  `path` varchar(100) DEFAULT NULL,
  `component` varchar(100) DEFAULT NULL,
  `redirect` varchar(100) DEFAULT NULL,
  `title` varchar(50) NOT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `sort` int NOT NULL DEFAULT '0',
  `hidden` tinyint(1) NOT NULL DEFAULT '0',
  `always_show` tinyint(1) NOT NULL DEFAULT '0',
  `keep_alive` tinyint(1) NOT NULL DEFAULT '0',
  `target` varchar(20) DEFAULT '_self',
  `permission` varchar(100) DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='管理后台菜单表';

-- 权限表
CREATE TABLE IF NOT EXISTS `ely_permission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `code` varchar(100) NOT NULL,
  `type` int NOT NULL DEFAULT '1', -- 1: 菜单, 2: 按钮, 3: API
  `menu_id` int DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `api_path` varchar(200) DEFAULT NULL,
  `api_method` varchar(20) DEFAULT NULL, -- GET, POST, PUT, DELETE等
  `status` int NOT NULL DEFAULT '1', -- 1: 启用, 0: 禁用
  `description` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `menu_id` (`menu_id`),
  KEY `parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';

-- 角色-权限关联表
CREATE TABLE IF NOT EXISTS `ely_role_permission_relation` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_id_permission_id` (`role_id`,`permission_id`),
  KEY `permission_id` (`permission_id`),
  CONSTRAINT `ely_role_permission_relation_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `ely_admin_role` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ely_role_permission_relation_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `ely_permission` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色-权限关联表';

-- 系统日志表
CREATE TABLE IF NOT EXISTS `ely_system_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_type` varchar(20) NOT NULL, -- admin 或 user
  `user_id` int DEFAULT NULL,
  `username` varchar(50) DEFAULT NULL,
  `operation` varchar(100) NOT NULL,
  `method` varchar(10) DEFAULT NULL,
  `path` varchar(100) DEFAULT NULL,
  `status` int DEFAULT NULL,
  `ip` varchar(50) DEFAULT NULL,
  `user_agent` text,
  `request_data` text,
  `response_data` text,
  `execution_time` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `user_type` (`user_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统日志表';

-- 用户组表（用户分组）
CREATE TABLE IF NOT EXISTS `ely_user_group` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户组表';

-- 用户-用户组关联表
CREATE TABLE IF NOT EXISTS `ely_user_group_relation` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `group_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id_group_id` (`user_id`,`group_id`),
  KEY `group_id` (`group_id`),
  CONSTRAINT `ely_user_group_relation_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `ely_user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ely_user_group_relation_ibfk_2` FOREIGN KEY (`group_id`) REFERENCES `ely_user_group` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户-用户组关联表';

-- 配置表（系统配置）
CREATE TABLE IF NOT EXISTS `ely_config` (
  `id` int NOT NULL AUTO_INCREMENT,
  `group` varchar(50) NOT NULL,
  `name` varchar(50) NOT NULL,
  `key` varchar(50) NOT NULL,
  `value` text,
  `type` varchar(20) DEFAULT 'string', -- string, number, boolean, array, object
  `description` varchar(255) DEFAULT NULL,
  `sort` int NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `key` (`key`),
  KEY `group` (`group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='配置表';

-- 字典表（系统字典）
CREATE TABLE IF NOT EXISTS `ely_dict` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type_code` varchar(50) NOT NULL,
  `type_name` varchar(50) NOT NULL,
  `code` varchar(50) NOT NULL,
  `name` varchar(50) NOT NULL,
  `value` varchar(255) DEFAULT NULL,
  `sort` int NOT NULL DEFAULT '0',
  `status` int NOT NULL DEFAULT '1',
  `remark` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `type_code_code` (`type_code`,`code`),
  KEY `type_code` (`type_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='字典表';

-- 创建初始超级管理员账号
INSERT INTO `ely_admin` (`username`, `password`, `real_name`, `email`, `status`) VALUES
('admin', SHA2(CONCAT('123456', 'your_jwt_secret_change_this'), 256), '系统管理员', 'admin@example.com', 1);

-- 创建初始角色
INSERT INTO `ely_admin_role` (`name`, `code`, `description`, `status`, `sort`) VALUES
('超级管理员', 'super_admin', '拥有所有权限', 1, 0),
('系统管理员', 'admin', '系统管理权限', 1, 1),
('内容管理员', 'content', '内容管理权限', 1, 2),
('普通操作员', 'operator', '基本操作权限', 1, 3);

-- 分配角色给超级管理员
INSERT INTO `ely_admin_role_relation` (`admin_id`, `role_id`) VALUES (1, 1);

-- 创建默认菜单
INSERT INTO `ely_admin_menu` (`parent_id`, `name`, `path`, `component`, `title`, `icon`, `sort`, `hidden`) VALUES
(0, 'System', '/system', 'Layout', '系统管理', 'setting', 1, 0),
(1, 'Admin', '/system/admin', 'system/admin/index', '管理员管理', 'user', 1, 0),
(1, 'Role', '/system/role', 'system/role/index', '角色管理', 'peoples', 2, 0),
(1, 'Menu', '/system/menu', 'system/menu/index', '菜单管理', 'tree-table', 3, 0),
(1, 'Dict', '/system/dict', 'system/dict/index', '字典管理', 'dict', 4, 0),
(1, 'Config', '/system/config', 'system/config/index', '参数设置', 'edit', 5, 0),
(1, 'Log', '/system/log', 'system/log/index', '日志管理', 'log', 6, 0),
(0, 'User', '/user', 'Layout', '用户管理', 'peoples', 2, 0),
(8, 'UserList', '/user/list', 'user/list/index', '用户列表', 'user', 1, 0),
(8, 'UserGroup', '/user/group', 'user/group/index', '用户分组', 'tree', 2, 0);

-- 创建权限
INSERT INTO `ely_permission` (`name`, `code`, `type`, `menu_id`, `parent_id`, `api_path`, `api_method`, `status`) VALUES
-- 管理员模块
('管理员列表', 'system:admin:list', 2, 2, NULL, '/admin/admins', 'GET', 1),
('管理员详情', 'system:admin:info', 2, 2, NULL, '/admin/admins/:id', 'GET', 1),
('管理员创建', 'system:admin:create', 2, 2, NULL, '/admin/admins', 'POST', 1),
('管理员编辑', 'system:admin:update', 2, 2, NULL, '/admin/admins/:id', 'PUT', 1),
('管理员删除', 'system:admin:delete', 2, 2, NULL, '/admin/admins/:id', 'DELETE', 1),

-- 角色模块
('角色列表', 'system:role:list', 2, 3, NULL, '/admin/roles', 'GET', 1),
('角色详情', 'system:role:info', 2, 3, NULL, '/admin/roles/:id', 'GET', 1),
('角色创建', 'system:role:create', 2, 3, NULL, '/admin/roles', 'POST', 1),
('角色编辑', 'system:role:update', 2, 3, NULL, '/admin/roles/:id', 'PUT', 1),
('角色删除', 'system:role:delete', 2, 3, NULL, '/admin/roles/:id', 'DELETE', 1),
('角色权限', 'system:role:permission', 2, 3, NULL, '/admin/roles/:id/permissions', 'GET', 1),
('设置角色权限', 'system:role:permission:update', 2, 3, NULL, '/admin/roles/:id/permissions', 'PUT', 1),

-- 菜单模块
('菜单列表', 'system:menu:list', 2, 4, NULL, '/admin/menus', 'GET', 1),
('菜单详情', 'system:menu:info', 2, 4, NULL, '/admin/menus/:id', 'GET', 1),
('菜单创建', 'system:menu:create', 2, 4, NULL, '/admin/menus', 'POST', 1),
('菜单编辑', 'system:menu:update', 2, 4, NULL, '/admin/menus/:id', 'PUT', 1),
('菜单删除', 'system:menu:delete', 2, 4, NULL, '/admin/menus/:id', 'DELETE', 1),

-- 用户管理模块
('用户列表', 'user:list', 2, 9, NULL, '/admin/users', 'GET', 1),
('用户详情', 'user:info', 2, 9, NULL, '/admin/users/:id', 'GET', 1),
('用户创建', 'user:create', 2, 9, NULL, '/admin/users', 'POST', 1),
('用户编辑', 'user:update', 2, 9, NULL, '/admin/users/:id', 'PUT', 1),
('用户删除', 'user:delete', 2, 9, NULL, '/admin/users/:id', 'DELETE', 1),
('用户启用/禁用', 'user:status', 2, 9, NULL, '/admin/users/:id/status', 'PUT', 1);

-- 分配权限给超级管理员角色
INSERT INTO `ely_role_permission_relation` (`role_id`, `permission_id`) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9), (1, 10),
(1, 11), (1, 12), (1, 13), (1, 14), (1, 15), (1, 16), (1, 17), (1, 18), (1, 19), (1, 20), (1, 21);

-- 创建初始配置
INSERT INTO `ely_config` (`group`, `name`, `key`, `value`, `type`, `description`, `sort`) VALUES
('system', '系统名称', 'system.name', 'Elysia管理系统', 'string', '系统名称', 1),
('system', '系统版本', 'system.version', '1.0.0', 'string', '系统版本号', 2),
('system', '登录限制', 'system.login.limit', '5', 'number', '同一账号允许同时在线数量', 3),
('system', '登录过期时间', 'system.login.expire', '2h', 'string', '登录过期时间', 4),
('system', '刷新令牌过期时间', 'system.refresh.expire', '7d', 'string', '刷新令牌过期时间', 5),
('upload', '上传限制', 'upload.size', '10', 'number', '上传文件大小限制(MB)', 6),
('upload', '允许的文件类型', 'upload.extensions', 'jpg,jpeg,png,gif,doc,docx,xls,xlsx,pdf', 'string', '允许上传的文件类型', 7);

-- 创建初始字典
INSERT INTO `ely_dict` (`type_code`, `type_name`, `code`, `name`, `value`, `sort`, `status`, `remark`) VALUES
('sys_user_status', '用户状态', '0', '禁用', '0', 1, 1, '禁用状态'),
('sys_user_status', '用户状态', '1', '启用', '1', 2, 1, '启用状态'),
('sys_gender', '性别', '0', '未知', '0', 1, 1, '未知'),
('sys_gender', '性别', '1', '男', '1', 2, 1, '男'),
('sys_gender', '性别', '2', '女', '2', 3, 1, '女');