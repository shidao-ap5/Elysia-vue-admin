# 验证码配置管理 API

## 概述

该API提供了动态配置验证码功能的接口，管理员可以通过这些接口来开启或关闭前台和后台的验证码功能。

## 认证要求

所有配置管理接口都需要管理员权限，请在请求头中包含有效的管理员JWT令牌：

```
Authorization: Bearer <admin_jwt_token>
```

## API 接口

### 1. 获取验证码配置

**GET** `/admin/config/captcha`

#### 描述
获取当前的验证码配置信息。

#### 响应示例
```json
{
  "code": 200,
  "data": {
    "admin": {
      "enabled": false
    },
    "user": {
      "enabled": true
    },
    "settings": {
      "length": 4,
      "type": "number",
      "expiry": 300
    }
  },
  "msg": "获取验证码配置成功"
}
```

#### 响应字段说明
- `admin.enabled`: 后台管理登录验证码开关
- `user.enabled`: 前台用户登录验证码开关
- `settings.length`: 验证码长度
- `settings.type`: 验证码类型（number/letter/mixed）
- `settings.expiry`: 验证码有效期（秒）

### 2. 更新验证码开关

**PUT** `/admin/config/captcha/switch`

#### 描述
更新验证码开关配置。

#### 请求体
```json
{
  "adminEnabled": false,
  "userEnabled": true
}
```

#### 请求参数说明
- `adminEnabled` (可选): 后台验证码开关，true=启用，false=禁用
- `userEnabled` (可选): 前台验证码开关，true=启用，false=禁用

#### 响应示例
```json
{
  "code": 200,
  "data": [
    {
      "key": "captcha.admin.enabled",
      "success": true
    },
    {
      "key": "captcha.user.enabled", 
      "success": true
    }
  ],
  "msg": "验证码配置更新成功"
}
```

## 验证码功能说明

### 后台验证码 (Admin Captcha)
- **默认状态**: 禁用
- **适用接口**: `/admin/auth/login`
- **获取验证码**: `/admin/auth/captcha`
- **说明**: 当启用时，管理员登录需要提供验证码

### 前台验证码 (User Captcha)
- **默认状态**: 启用
- **适用接口**: `/api/auth/login`
- **获取验证码**: `/api/auth/captcha`
- **说明**: 当启用时，用户登录需要提供验证码

## 验证码配置在数据库中的存储

验证码相关配置存储在 `ely_config` 表中：

```sql
-- 后台验证码开关
INSERT INTO ely_config (group, name, key, value, type, description) 
VALUES ('security', '后台验证码开关', 'captcha.admin.enabled', 'false', 'boolean', '是否启用后台管理登录验证码');

-- 前台验证码开关  
INSERT INTO ely_config (group, name, key, value, type, description)
VALUES ('security', '前台验证码开关', 'captcha.user.enabled', 'true', 'boolean', '是否启用前台用户登录验证码');
```

## 使用示例

### 1. 获取当前配置
```bash
curl -X GET "http://localhost:3001/admin/config/captcha" \
  -H "Authorization: Bearer <admin_token>"
```

### 2. 启用后台验证码
```bash
curl -X PUT "http://localhost:3001/admin/config/captcha/switch" \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{"adminEnabled": true}'
```

### 3. 禁用前台验证码
```bash
curl -X PUT "http://localhost:3001/admin/config/captcha/switch" \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{"userEnabled": false}'
```

### 4. 同时设置前后台验证码
```bash
curl -X PUT "http://localhost:3001/admin/config/captcha/switch" \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{"adminEnabled": true, "userEnabled": false}'
```

## 注意事项

1. **权限控制**: 只有管理员可以修改验证码配置
2. **即时生效**: 配置修改后立即生效，无需重启应用
3. **缓存机制**: 配置更改会同时更新内存缓存和Redis缓存
4. **日志记录**: 所有配置修改操作都会记录到控制台日志
5. **Redis依赖**: 验证码功能依赖Redis，如果Redis不可用，验证码验证会被跳过
6. **验证码类型**: 支持数字、字母、混合三种类型的验证码生成

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 401 | 未认证或权限不足 |
| 400 | 请求参数错误 |
| 500 | 服务器内部错误 |