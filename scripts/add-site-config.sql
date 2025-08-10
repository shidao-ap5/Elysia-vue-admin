-- -----------------------------------------------
-- 添加网站配置信息到ely_config表
-- -----------------------------------------------
-- 说明: 这些配置将用于前端页面显示和SEO优化
-- 使用: 通过/api/config和/api/index/config接口获取

-- -----------------------------
-- 1. 基础UI配置
-- -----------------------------

-- 网站LOGO (显示在导航栏和登录页)
INSERT INTO `ely_config` VALUES (10, 'site', '网站LOGO', 'site.logo', '/assets/logo.png', 'string', '网站LOGO图片路径', 1, NOW(), NOW());

-- 登录背景图 (登录页面的背景图片)
INSERT INTO `ely_config` VALUES (11, 'site', '登录背景图', 'site.login_bg', '/assets/login-bg.jpg', 'string', '登录页面背景图片路径', 2, NOW(), NOW());

-- -----------------------------
-- 2. 网站信息配置
-- -----------------------------

-- 网站版权信息 (显示在页面底部)
INSERT INTO `ely_config` VALUES (12, 'site', '版权信息', 'site.copyright', '© 2025 Elysia-vue-admin All Rights Reserved.', 'string', '网站底部版权信息', 3, NOW(), NOW());

-- 网站ICP备案 (中国大陆网站需要)
INSERT INTO `ely_config` VALUES (13, 'site', 'ICP备案', 'site.icp', '京ICP备XXXXXXXX号', 'string', '网站ICP备案信息', 4, NOW(), NOW());

-- -----------------------------
-- 3. SEO相关配置
-- -----------------------------

-- 网站描述 (用于SEO)
INSERT INTO `ely_config` VALUES (14, 'site', '网站描述', 'site.description', '基于Elysia.js和Vue的高性能后台管理系统', 'string', '网站SEO描述', 5, NOW(), NOW());

-- 网站关键词 (用于SEO)
INSERT INTO `ely_config` VALUES (15, 'site', '网站关键词', 'site.keywords', 'Elysia,Vue,Admin,后台管理,Bun', 'string', '网站SEO关键词', 6, NOW(), NOW());

-- -----------------------------
-- 4. UI功能配置
-- -----------------------------

-- 是否显示标签页 (多标签页浏览模式)
INSERT INTO `ely_config` VALUES (16, 'site', '显示标签页', 'site.show_tabs', 'true', 'boolean', '是否显示多标签页', 7, NOW(), NOW());

-- 是否显示面包屑 (导航路径)
INSERT INTO `ely_config` VALUES (17, 'site', '显示面包屑', 'site.show_breadcrumb', 'true', 'boolean', '是否显示面包屑导航', 8, NOW(), NOW());