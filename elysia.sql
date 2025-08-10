/*
 Navicat Premium Data Transfer

 Source Server         : xpcn
 Source Server Type    : MySQL
 Source Server Version : 50726
 Source Host           : localhost:3306
 Source Schema         : elysia

 Target Server Type    : MySQL
 Target Server Version : 50726
 File Encoding         : 65001

 Date: 10/08/2025 16:02:42
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for ely_admin
-- ----------------------------
DROP TABLE IF EXISTS `ely_admin`;
CREATE TABLE `ely_admin`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `real_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` int(11) NOT NULL DEFAULT 1,
  `last_login_ip` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `last_login_time` datetime NULL DEFAULT NULL,
  `login_count` int(11) NOT NULL DEFAULT 0,
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username`) USING BTREE,
  UNIQUE INDEX `email`(`email`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '管理员表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_admin
-- ----------------------------
INSERT INTO `ely_admin` VALUES (1, 'admin', 'pbkdf2:sha512:10000:60b9f54ea374d238afe7193563a103c2:2aebf59e361f74f26c84ce6c86a7b88e1c916591be0b4c0f1e0ee0c5810ef1e0911ef57d413dec8e810cf6150277dcc16d051b43763edfc2296632f2fc8bc33e', '系统管理员', 'admin@example.com', NULL, NULL, 1, NULL, '2025-08-10 07:41:36', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 07:41:36', NULL);

-- ----------------------------
-- Table structure for ely_admin_menu
-- ----------------------------
DROP TABLE IF EXISTS `ely_admin_menu`;
CREATE TABLE `ely_admin_menu`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `parent_id` int(11) NULL DEFAULT 0,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `path` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `component` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `redirect` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `title` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `sort` int(11) NOT NULL DEFAULT 0,
  `hidden` tinyint(1) NOT NULL DEFAULT 0,
  `always_show` tinyint(1) NOT NULL DEFAULT 0,
  `keep_alive` tinyint(1) NOT NULL DEFAULT 0,
  `target` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT '_self',
  `permission` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` int(11) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `parent_id`(`parent_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '管理后台菜单表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_admin_menu
-- ----------------------------
INSERT INTO `ely_admin_menu` VALUES (1, 0, 'System', '/system', 'Layout', NULL, '系统管理', 'setting', 1, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (2, 1, 'Admin', '/system/admin', 'system/admin/index', NULL, '管理员管理', 'user', 1, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (3, 1, 'Role', '/system/role', 'system/role/index', NULL, '角色管理', 'peoples', 2, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (4, 1, 'Menu', '/system/menu', 'system/menu/index', NULL, '菜单管理', 'tree-table', 3, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (5, 1, 'Dict', '/system/dict', 'system/dict/index', NULL, '字典管理', 'dict', 4, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (6, 1, 'Config', '/system/config', 'system/config/index', NULL, '参数设置', 'edit', 5, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (7, 1, 'Log', '/system/log', 'system/log/index', NULL, '日志管理', 'log', 6, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (8, 0, 'User', '/user', 'Layout', NULL, '用户管理', 'peoples', 2, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (9, 8, 'UserList', '/user/list', 'user/list/index', NULL, '用户列表', 'user', 1, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_admin_menu` VALUES (10, 8, 'UserGroup', '/user/group', 'user/group/index', NULL, '用户分组', 'tree', 2, 0, 0, 0, '_self', NULL, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24');

-- ----------------------------
-- Table structure for ely_admin_role
-- ----------------------------
DROP TABLE IF EXISTS `ely_admin_role`;
CREATE TABLE `ely_admin_role`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` int(11) NOT NULL DEFAULT 1,
  `sort` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `code`(`code`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '管理员角色表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_admin_role
-- ----------------------------
INSERT INTO `ely_admin_role` VALUES (1, '超级管理员', 'super_admin', '拥有所有权限', 1, 0, '2025-08-10 08:48:24', '2025-08-10 08:48:24', NULL);
INSERT INTO `ely_admin_role` VALUES (2, '系统管理员', 'admin', '系统管理权限', 1, 1, '2025-08-10 08:48:24', '2025-08-10 08:48:24', NULL);
INSERT INTO `ely_admin_role` VALUES (3, '内容管理员', 'content', '内容管理权限', 1, 2, '2025-08-10 08:48:24', '2025-08-10 08:48:24', NULL);
INSERT INTO `ely_admin_role` VALUES (4, '普通操作员', 'operator', '基本操作权限', 1, 3, '2025-08-10 08:48:24', '2025-08-10 08:48:24', NULL);
INSERT INTO `ely_admin_role` VALUES (5, '超级管理员', 'superadmin', '拥有系统最高权限', 1, 0, '2025-08-10 15:40:51', '2025-08-10 15:40:51', NULL);

-- ----------------------------
-- Table structure for ely_admin_role_relation
-- ----------------------------
DROP TABLE IF EXISTS `ely_admin_role_relation`;
CREATE TABLE `ely_admin_role_relation`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `admin_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `admin_id_role_id`(`admin_id`, `role_id`) USING BTREE,
  INDEX `role_id`(`role_id`) USING BTREE,
  CONSTRAINT `ely_admin_role_relation_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `ely_admin` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `ely_admin_role_relation_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `ely_admin_role` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '管理员-角色关联表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_admin_role_relation
-- ----------------------------
INSERT INTO `ely_admin_role_relation` VALUES (1, 1, 1, '2025-08-10 08:48:24');

-- ----------------------------
-- Table structure for ely_config
-- ----------------------------
DROP TABLE IF EXISTS `ely_config`;
CREATE TABLE `ely_config`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `group` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `key` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'string',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `sort` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `key`(`key`) USING BTREE,
  INDEX `group`(`group`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 19 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '配置表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_config
-- ----------------------------
INSERT INTO `ely_config` VALUES (1, 'system', '系统名称', 'system.name', 'Elysia-vue-admin管理系统', 'string', '系统名称', 1, '2025-08-10 08:48:24', '2025-08-10 12:24:03');
INSERT INTO `ely_config` VALUES (2, 'system', '系统版本', 'system.version', '1.0.1', 'string', '系统版本号', 2, '2025-08-10 08:48:24', '2025-08-10 12:32:18');
INSERT INTO `ely_config` VALUES (3, 'system', '登录限制', 'system.login.limit', '5', 'number', '同一账号允许同时在线数量', 3, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_config` VALUES (4, 'system', '登录过期时间', 'system.login.expire', '2h', 'string', '登录过期时间', 4, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_config` VALUES (5, 'system', '刷新令牌过期时间', 'system.refresh.expire', '7d', 'string', '刷新令牌过期时间', 5, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_config` VALUES (6, 'upload', '上传限制', 'upload.size', '10', 'number', '上传文件大小限制(MB)', 6, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_config` VALUES (7, 'upload', '允许的文件类型', 'upload.extensions', 'jpg,jpeg,png,gif,doc,docx,xls,xlsx,pdf', 'string', '允许上传的文件类型', 7, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_config` VALUES (8, 'security', '后台验证码开关', 'captcha.admin.enabled', 'true', 'boolean', '是否启用后台管理登录验证码', 1, '2025-08-10 15:45:43', '2025-08-10 15:56:23');
INSERT INTO `ely_config` VALUES (9, 'security', '前台验证码开关', 'captcha.user.enabled', 'true', 'boolean', '是否启用前台用户登录验证码', 2, '2025-08-10 15:45:43', '2025-08-10 15:45:43');

-- ----------------------------
-- Table structure for ely_dict
-- ----------------------------
DROP TABLE IF EXISTS `ely_dict`;
CREATE TABLE `ely_dict`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `type_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `sort` int(11) NOT NULL DEFAULT 0,
  `status` int(11) NOT NULL DEFAULT 1,
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `type_code_code`(`type_code`, `code`) USING BTREE,
  INDEX `type_code`(`type_code`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '字典表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_dict
-- ----------------------------
INSERT INTO `ely_dict` VALUES (1, 'sys_user_status', '用户状态', '0', '禁用', '0', 1, 1, '禁用状态', '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_dict` VALUES (2, 'sys_user_status', '用户状态', '1', '启用', '1', 2, 1, '启用状态', '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_dict` VALUES (3, 'sys_gender', '性别', '0', '未知', '0', 1, 1, '未知', '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_dict` VALUES (4, 'sys_gender', '性别', '1', '男', '1', 2, 1, '男', '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_dict` VALUES (5, 'sys_gender', '性别', '2', '女', '2', 3, 1, '女', '2025-08-10 08:48:24', '2025-08-10 08:48:24');

-- ----------------------------
-- Table structure for ely_permission
-- ----------------------------
DROP TABLE IF EXISTS `ely_permission`;
CREATE TABLE `ely_permission`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` int(11) NOT NULL DEFAULT 1,
  `menu_id` int(11) NULL DEFAULT NULL,
  `parent_id` int(11) NULL DEFAULT NULL,
  `api_path` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `api_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` int(11) NOT NULL DEFAULT 1,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `code`(`code`) USING BTREE,
  INDEX `menu_id`(`menu_id`) USING BTREE,
  INDEX `parent_id`(`parent_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 24 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '权限表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_permission
-- ----------------------------
INSERT INTO `ely_permission` VALUES (1, '管理员列表', 'system:admin:list', 2, 2, NULL, '/admin/admins', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (2, '管理员详情', 'system:admin:info', 2, 2, NULL, '/admin/admins/:id', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (3, '管理员创建', 'system:admin:create', 2, 2, NULL, '/admin/admins', 'POST', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (4, '管理员编辑', 'system:admin:update', 2, 2, NULL, '/admin/admins/:id', 'PUT', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (5, '管理员删除', 'system:admin:delete', 2, 2, NULL, '/admin/admins/:id', 'DELETE', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (6, '角色列表', 'system:role:list', 2, 3, NULL, '/admin/roles', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (7, '角色详情', 'system:role:info', 2, 3, NULL, '/admin/roles/:id', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (8, '角色创建', 'system:role:create', 2, 3, NULL, '/admin/roles', 'POST', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (9, '角色编辑', 'system:role:update', 2, 3, NULL, '/admin/roles/:id', 'PUT', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (10, '角色删除', 'system:role:delete', 2, 3, NULL, '/admin/roles/:id', 'DELETE', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (11, '角色权限', 'system:role:permission', 2, 3, NULL, '/admin/roles/:id/permissions', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (12, '设置角色权限', 'system:role:permission:update', 2, 3, NULL, '/admin/roles/:id/permissions', 'PUT', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (13, '菜单列表', 'system:menu:list', 2, 4, NULL, '/admin/menus', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (14, '菜单详情', 'system:menu:info', 2, 4, NULL, '/admin/menus/:id', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (15, '菜单创建', 'system:menu:create', 2, 4, NULL, '/admin/menus', 'POST', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (16, '菜单编辑', 'system:menu:update', 2, 4, NULL, '/admin/menus/:id', 'PUT', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (17, '菜单删除', 'system:menu:delete', 2, 4, NULL, '/admin/menus/:id', 'DELETE', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (18, '用户列表', 'user:list', 2, 9, NULL, '/admin/users', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (19, '用户详情', 'user:info', 2, 9, NULL, '/admin/users/:id', 'GET', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (20, '用户创建', 'user:create', 2, 9, NULL, '/admin/users', 'POST', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (21, '用户编辑', 'user:update', 2, 9, NULL, '/admin/users/:id', 'PUT', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (22, '用户删除', 'user:delete', 2, 9, NULL, '/admin/users/:id', 'DELETE', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');
INSERT INTO `ely_permission` VALUES (23, '用户启用/禁用', 'user:status', 2, 9, NULL, '/admin/users/:id/status', 'PUT', 1, NULL, '2025-08-10 08:48:24', '2025-08-10 08:48:24');

-- ----------------------------
-- Table structure for ely_role_permission_relation
-- ----------------------------
DROP TABLE IF EXISTS `ely_role_permission_relation`;
CREATE TABLE `ely_role_permission_relation`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `role_id` int(11) NOT NULL,
  `permission_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `role_id_permission_id`(`role_id`, `permission_id`) USING BTREE,
  INDEX `permission_id`(`permission_id`) USING BTREE,
  CONSTRAINT `ely_role_permission_relation_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `ely_admin_role` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `ely_role_permission_relation_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `ely_permission` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 22 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '角色-权限关联表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_role_permission_relation
-- ----------------------------
INSERT INTO `ely_role_permission_relation` VALUES (1, 1, 1, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (2, 1, 2, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (3, 1, 3, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (4, 1, 4, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (5, 1, 5, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (6, 1, 6, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (7, 1, 7, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (8, 1, 8, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (9, 1, 9, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (10, 1, 10, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (11, 1, 11, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (12, 1, 12, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (13, 1, 13, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (14, 1, 14, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (15, 1, 15, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (16, 1, 16, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (17, 1, 17, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (18, 1, 18, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (19, 1, 19, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (20, 1, 20, '2025-08-10 08:48:24');
INSERT INTO `ely_role_permission_relation` VALUES (21, 1, 21, '2025-08-10 08:48:24');

-- ----------------------------
-- Table structure for ely_system_log
-- ----------------------------
DROP TABLE IF EXISTS `ely_system_log`;
CREATE TABLE `ely_system_log`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int(11) NULL DEFAULT NULL,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `operation` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `method` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `path` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` int(11) NULL DEFAULT NULL,
  `ip` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `request_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `response_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `execution_time` int(11) NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_id`(`user_id`) USING BTREE,
  INDEX `user_type`(`user_type`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '系统日志表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_system_log
-- ----------------------------

-- ----------------------------
-- Table structure for ely_user
-- ----------------------------
DROP TABLE IF EXISTS `ely_user`;
CREATE TABLE `ely_user`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nickname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `real_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `gender` tinyint(4) NULL DEFAULT 0,
  `birthday` date NULL DEFAULT NULL,
  `status` int(11) NOT NULL DEFAULT 1,
  `last_login_ip` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `last_login_time` datetime NULL DEFAULT NULL,
  `login_count` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username`) USING BTREE,
  UNIQUE INDEX `email`(`email`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_user
-- ----------------------------

-- ----------------------------
-- Table structure for ely_user_group
-- ----------------------------
DROP TABLE IF EXISTS `ely_user_group`;
CREATE TABLE `ely_user_group`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` int(11) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户组表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_user_group
-- ----------------------------

-- ----------------------------
-- Table structure for ely_user_group_relation
-- ----------------------------
DROP TABLE IF EXISTS `ely_user_group_relation`;
CREATE TABLE `ely_user_group_relation`  (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `user_id_group_id`(`user_id`, `group_id`) USING BTREE,
  INDEX `group_id`(`group_id`) USING BTREE,
  CONSTRAINT `ely_user_group_relation_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `ely_user` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `ely_user_group_relation_ibfk_2` FOREIGN KEY (`group_id`) REFERENCES `ely_user_group` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户-用户组关联表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ely_user_group_relation
-- ----------------------------

SET FOREIGN_KEY_CHECKS = 1;
