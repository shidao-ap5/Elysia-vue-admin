# 管理员认证API文档

## 基本信息

- 基础路径: `/admin/auth`
- 认证方式: Bearer Token JWT
- 内容类型: application/json

## 通用响应格式

所有API响应都遵循以下格式:

```json
{
  "code": 200,       // 状态码: 200成功，401未授权，400请求错误，500服务器错误
  "data": {},        // 响应数据，可能是对象、数组或null
  "msg": "消息内容"   // 提示信息
}
```

## 接口列表

### 1. 管理员登录

管理员登录并获取访问令牌。

- **URL**: `/admin/auth/login`
- **方法**: `POST`
- **是否需要认证**: 否

**请求参数**:

```json
{
  "username": "admin",    // 管理员用户名
  "password": "password", // 管理员密码
  "captchaId": "xxx",     // 验证码ID（如果启用）
  "captcha": "123456"     // 验证码（如果启用）
}
```

**响应示例**:

```json
{
  "code": 200,
  "data": {
    "token": "eyJhbGci...",        // JWT访问令牌
    "refreshToken": "eyJhbGci...", // 刷新令牌
    "expiresIn": 7200,             // 访问令牌过期时间(秒)
    "user": {
      "id": 1,
      "username": "admin",
      "roles": ["admin", "super_admin"]
    }
  },
  "msg": "管理员登录成功"
}
```

**错误响应**:

```json
{
  "code": 401,
  "data": null,
  "msg": "用户名或密码错误"
}
```

### 2. 管理员登出

使令牌失效，登出系统。

- **URL**: `/admin/auth/logout`
- **方法**: `POST`
- **是否需要认证**: 是

**请求头**:

```
Authorization: Bearer {token}
```

**请求参数**: 无

**响应示例**:

```json
{
  "code": 200,
  "data": null,
  "msg": "登出成功"
}
```

### 3. 刷新令牌

使用刷新令牌获取新的访问令牌。

- **URL**: `/admin/auth/refresh`
- **方法**: `POST`
- **是否需要认证**: 否

**请求参数**:

```json
{
  "refreshToken": "eyJhbGci..." // 刷新令牌
}
```

**响应示例**:

```json
{
  "code": 200,
  "data": {
    "token": "eyJhbGci...",    // 新的访问令牌
    "expiresIn": 7200          // 访问令牌过期时间(秒)
  },
  "msg": "刷新成功"
}
```

**错误响应**:

```json
{
  "code": 401,
  "data": null,
  "msg": "刷新令牌无效或已过期"
}
```

### 4. 获取管理员信息

获取当前登录管理员的详细信息和权限。

- **URL**: `/admin/auth/profile`
- **方法**: `GET`
- **是否需要认证**: 是

**请求头**:

```
Authorization: Bearer {token}
```

**请求参数**: 无

**响应示例**:

```json
{
  "code": 200,
  "data": {
    "id": 1,
    "username": "admin",
    "roles": ["admin", "super_admin"],
    "permissions": [
      "system:user:list",
      "system:user:add",
      "system:user:edit",
      "system:user:delete"
    ],
    "isAdmin": true
  },
  "msg": "获取管理员信息成功"
}
```

**错误响应**:

```json
{
  "code": 401,
  "data": null,
  "msg": "无效的管理员令牌"
}
```

### 5. 修改管理员密码

修改当前登录管理员的密码。

- **URL**: `/admin/auth/change-password`
- **方法**: `POST`
- **是否需要认证**: 是

**请求头**:

```
Authorization: Bearer {token}
```

**请求参数**:

```json
{
  "oldPassword": "old_password",  // 原密码
  "newPassword": "new_password",  // 新密码
  "confirmPassword": "new_password" // 确认密码
}
```

**响应示例**:

```json
{
  "code": 200,
  "data": null,
  "msg": "密码修改成功"
}
```

**错误响应**:

```json
{
  "code": 400,
  "data": null,
  "msg": "原密码错误"
}
```

### 6. 获取验证码

获取登录验证码（如果启用）。

- **URL**: `/admin/auth/captcha`
- **方法**: `GET`
- **是否需要认证**: 否

**请求参数**: 无

**响应示例**:

```json
{
  "code": 200,
  "data": {
    "captchaId": "a1b2c3d4...",                    // 验证码ID，登录时需要提交
    "captchaImage": "data:image/png;base64,iVBOR...", // Base64编码的验证码图像
    "enabled": true                                 // 验证码是否启用
  },
  "msg": "验证码获取成功"
}
```

## 错误码说明

| 状态码 | 说明 |
| ----- | --- |
| 200 | 请求成功 |
| 400 | 请求参数错误 |
| 401 | 未授权或令牌失效 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 认证流程

1. 调用登录接口获取 `token` 和 `refreshToken`
2. 在后续请求中添加请求头 `Authorization: Bearer {token}`
3. 当 `token` 过期时，使用 `refreshToken` 调用刷新接口获取新的 `token`
4. 登出时调用登出接口使当前 `token` 失效

## 安全性说明

- JWT令牌过期时间默认2小时
- 刷新令牌过期时间默认7天
- 可配置是否启用验证码
- 密码加密存储，使用bcrypt或同等安全算法