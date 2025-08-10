Elysia-vue-admin
📋 项目概述
Elysia-vue-admin 是基于 Elysia.js 构建的高性能后端管理系统，采用 TypeScript 开发，为现代化管理应用提供完整的 API 支持。项目采用前后端分离架构，后端专注于提供安全、高效的 RESTful API，配合前端 vue-next-admin 框架提供完整的企业级管理解决方案。
🌟 核心功能
🔐 安全认证系统
JWT认证: 无状态用户身份验证，保障系统安全
Casbin RBAC: 基于角色的细粒度访问控制
多点登录控制: 可配置单点登录限制，提高账户安全性
API权限管理: 精确到接口级别的访问控制
👥 用户权限管理
用户管理: 完整的用户生命周期管理
角色管理: 灵活的权限分组，支持API/菜单/按钮权限分配
菜单管理: 动态菜单配置，适配不同角色权限
按钮权限: 页面级操作权限精细控制
🚀 快速开发工具
AutoCode生成器: 自动生成CRUD代码，提高开发效率
表单生成器: 基于规则的可视化表单设计工具
API自动文档: 集成Swagger，自动生成接口文档
RESTful设计: 规范化的API设计模式
📁 文件存储系统
多云存储: 支持本地、七牛云、阿里云、腾讯云存储
分片上传: 高效处理大文件上传
断点续传: 保障文件上传可靠性
文件管理: 全面的文件元数据管理
🔧 系统管理
配置管理: 动态系统配置，无需重启服务
日志管理: 全方位操作日志记录与分析
系统监控: 实时监控服务运行状态
数据字典: 统一管理系统枚举值和配置项
💻 技术栈
核心框架: Elysia.js + TypeScript
数据库: PostgreSQL / MySQL
ORM层: Prisma / TypeORM
缓存: Redis
认证: JWT + Bcrypt
权限: Casbin
文档: Swagger / OpenAPI
存储: 多云存储适配







后端管理系统 API 设计文档
📚 API 概述
本文档详细描述基于 Elysia.js 构建的后端管理系统 API 架构，配合 vue-next-admin 前端框架使用。
基础信息
基础URL: /api/v1
响应格式: JSON
认证方式: JWT Bearer Token
默认请求头: Content-Type: application/json
通用响应格式
🔐 安全认证 API
认证接口
接口路径	方法	描述
/auth/login	POST	用户登录，获取Token
/auth/refresh	POST	刷新访问Token
/auth/logout	POST	退出登录，清除Token
/auth/captcha	GET	获取验证码
权限校验
接口路径	方法	描述
/auth/permissions	GET	获取当前用户权限列表
/auth/check	POST	检查当前用户对特定资源的权限
👥 用户权限管理 API
用户管理
接口路径	方法	描述
/users	GET	获取用户列表，支持分页和条件筛选
/users/:id	GET	获取指定用户详情
/users	POST	创建新用户
/users/:id	PUT	更新用户信息
/users/:id	DELETE	删除用户
/users/batch	DELETE	批量删除用户
/users/password	PUT	修改密码
角色管理
接口路径	方法	描述
/roles	GET	获取角色列表
/roles/:id	GET	获取指定角色详情
/roles	POST	创建新角色
/roles/:id	PUT	更新角色信息
/roles/:id	DELETE	删除角色
/roles/:id/permissions	GET	获取角色权限
/roles/:id/permissions	POST	设置角色权限
菜单管理
接口路径	方法	描述
/menus	GET	获取菜单树结构
/menus/:id	GET	获取指定菜单详情
/menus	POST	创建新菜单
/menus/:id	PUT	更新菜单信息
/menus/:id	DELETE	删除菜单
/menus/user-menus	GET	获取当前用户菜单
权限管理
接口路径	方法	描述
/permissions	GET	获取权限列表
/permissions/:id	GET	获取指定权限详情
/permissions	POST	创建权限项
/permissions/:id	PUT	更新权限信息
/permissions/:id	DELETE	删除权限项
🚀 开发工具 API
AutoCode生成器
接口路径	方法	描述
/tools/autocode/tables	GET	获取数据库表列表
/tools/autocode/table/:name	GET	获取表结构详情
/tools/autocode/preview	POST	预览生成代码
/tools/autocode/create	POST	生成代码并保存
表单生成器
接口路径	方法	描述
/tools/form-generator/templates	GET	获取表单模板列表
/tools/form-generator/templates/:id	GET	获取表单模板详情
/tools/form-generator/templates	POST	保存表单模板
/tools/form-generator/templates/:id	PUT	更新表单模板
/tools/form-generator/templates/:id	DELETE	删除表单模板
📁 文件存储系统 API
文件管理
接口路径	方法	描述
/files	GET	获取文件列表
/files/:id	GET	获取文件详情/下载文件
/files/upload	POST	上传文件
/files/chunk-upload	POST	分片上传文件
/files/chunk-upload/merge	POST	合并分片
/files/chunk-upload/progress	GET	获取上传进度
/files/:id	DELETE	删除文件
存储配置
接口路径	方法	描述
/files/config	GET	获取存储配置
/files/config	PUT	更新存储配置
/files/switch-provider	PUT	切换存储提供商
🔧 系统管理 API
系统配置
接口路径	方法	描述
/system/configs	GET	获取系统配置列表
/system/configs/:key	GET	获取指定配置项
/system/configs	PUT	更新系统配置
操作日志
接口路径	方法	描述
/system/logs/operation	GET	获取操作日志列表
/system/logs/operation/:id	GET	获取日志详情
/system/logs/operation	DELETE	清空日志
系统监控
接口路径	方法	描述
/system/monitor/server	GET	获取服务器状态
/system/monitor/online-users	GET	获取在线用户列表
/system/monitor/kick-user/:id	POST	踢出在线用户
数据字典
接口路径	方法	描述
/system/dict/types	GET	获取字典类型列表
/system/dict/types/:id	GET	获取字典类型详情
/system/dict/types	POST	创建字典类型
/system/dict/types/:id	PUT	更新字典类型
/system/dict/types/:id	DELETE	删除字典类型
/system/dict/items	GET	获取字典数据列表
/system/dict/items/:id	GET	获取字典数据详情
/system/dict/items	POST	创建字典数据
/system/dict/items/:id	PUT	更新字典数据
/system/dict/items/:id	DELETE	删除字典数据
/system/dict/data/:typeCode	GET	根据类型码获取字典数据
🎨 界面功能支持 API
富文本编辑器
接口路径	方法	描述
/editor/upload-image	POST	上传编辑器图片
/editor/upload-video	POST	上传编辑器视频
数据导入导出
接口路径	方法	描述
/excel/import/:module	POST	导入Excel数据
/excel/export/:module	GET	导出Excel数据
/excel/template/:module	GET	下载导入模板
🧩 API 实现注意事项
权限设计
使用 Casbin 实现 RBAC 权限控制
每个 API 端点需要定义对应的权限项
权限粒度可细化到 HTTP 方法级别
认证机制
JWT 令牌包含用户ID、角色、权限等基本信息
访问令牌有效期为2小时，刷新令牌有效期为7天
可选配置单点登录限制，踢出其他已登录会话
安全措施
所有 API 请求需要进行 CSRF 防护
敏感接口需要添加验证码保护
实现 API 调用频率限制，防止恶意请求
所有请求日志记录，便于审计和问题排查
数据交互
列表接口支持分页、排序和条件筛选
批量操作接口支持事务处理
文件上传接口支持进度跟踪和断点续传
返回数据需要脱敏处理，不暴露敏感信息
📐 API 开发规范
URL命名: 使用资源名词复数形式，如 /users, /roles
请求方法: 严格遵循 RESTful 原则：
GET: 获取数据
POST: 创建资源
PUT: 更新资源
DELETE: 删除资源
状态码:
200: 成功
400: 请求错误
401: 未认证
403: 无权限
404: 资源不存在
500: 服务器错误
版本控制: API路径中包含版本号 /api/v1/...
文档: 使用 Swagger 自动生成 API 文档
此 API 设计为前后端分离架构提供了完整的交互接口，支持 vue-next-admin 前端所需的全部功能，并采用了当前最佳实践确保系统的安全性、可扩展性和易维护性。