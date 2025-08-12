# 菜单管理 API 接口文档

本文档详细说明了系统菜单管理相关的API接口，包括菜单的查询、新增、修改、删除等操作。

## 接口基本信息

- **基础路径**: `/admin/menu`
- **权限要求**: 需要管理员认证，请在请求头中携带令牌
- **请求头**:
  ```
  Authorization: Bearer {token}
  ```

## 1. 获取菜单路由

获取当前管理员的菜单路由，用于前端动态路由权限控制。

### 请求信息

- **路径**: `/route`
- **方法**: `GET`

### 响应结果

```json
{
  "code": 200,
  "msg": "获取菜单路由成功",
  "data": [
    {
      "path": "/system",
      "name": "System",
      "component": "Layout",
      "redirect": "/system/menu",
      "meta": {
        "title": "系统管理",
        "icon": "setting",
        "hidden": false,
        "keepAlive": false,
        "sort": 1
      },
      "children": [
        {
          "path": "/system/menu",
          "name": "Menu",
          "component": "system/menu/index",
          "meta": {
            "title": "菜单管理",
            "icon": "tree-table",
            "hidden": false,
            "keepAlive": false,
            "sort": 3
          }
        }
      ]
    }
  ]
}
```

## 2. 获取菜单列表

获取菜单列表，支持分页和筛选。

### 请求信息

- **路径**: `/list`
- **方法**: `GET`
- **请求参数**:

| 参数名 | 类型 | 必填 | 描述 | 示例 |
|--------|------|------|------|------|
| page | number | 否 | 页码，默认1 | 1 |
| pageSize | number | 否 | 每页数量，默认100 | 100 |
| name | string | 否 | 菜单名称或标识(模糊查询) | system |
| status | number | 否 | 状态筛选(0禁用,1启用) | 1 |

### 响应结果

```json
{
  "code": 200,
  "msg": "获取菜单列表成功",
  "data": {
    "list": [
      {
        "id": 1,
        "parentId": 0,
        "name": "System",
        "path": "/system",
        "component": "Layout",
        "redirect": null,
        "title": "系统管理",
        "icon": "setting",
        "sort": 1,
        "hidden": false,
        "alwaysShow": false,
        "keepAlive": false,
        "target": "_self",
        "permission": null,
        "status": 1,
        "createdAt": "2025-08-10T08:48:24.000Z",
        "updatedAt": "2025-08-10T08:48:24.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 100,
      "total": 10,
      "totalPages": 1
    }
  }
}
```

## 3. 获取所有菜单

获取所有菜单（树形结构），用于下拉选择等。

### 请求信息

- **路径**: `/all`
- **方法**: `GET`

### 响应结果

```json
{
  "code": 200,
  "msg": "获取所有菜单成功",
  "data": [
    {
      "id": 1,
      "parentId": 0,
      "name": "System",
      "path": "/system",
      "component": "Layout",
      "title": "系统管理",
      "icon": "setting",
      "sort": 1,
      "hidden": false,
      "status": 1,
      "children": [
        {
          "id": 2,
          "parentId": 1,
          "name": "Menu",
          "path": "/system/menu",
          "component": "system/menu/index",
          "title": "菜单管理",
          "icon": "tree-table"
        }
      ]
    }
  ]
}
```

## 4. 获取菜单详情

获取指定ID的菜单详情。

### 请求信息

- **路径**: `/detail/:id`
- **方法**: `GET`
- **路径参数**:

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| id | number | 是 | 菜单ID |

### 响应结果

```json
{
  "code": 200,
  "msg": "获取菜单详情成功",
  "data": {
    "id": 4,
    "parentId": 1,
    "name": "Menu",
    "path": "/system/menu",
    "component": "system/menu/index",
    "redirect": null,
    "title": "菜单管理",
    "icon": "tree-table",
    "sort": 3,
    "hidden": false,
    "alwaysShow": false,
    "keepAlive": false,
    "target": "_self",
    "permission": null,
    "status": 1,
    "createdAt": "2025-08-10T08:48:24.000Z",
    "updatedAt": "2025-08-10T08:48:24.000Z"
  }
}
```

## 5. 添加菜单

创建新的菜单。

### 请求信息

- **路径**: `/add`
- **方法**: `POST`
- **请求体**:

```json
{
  "parentId": 1,           // 父菜单ID，0表示顶级菜单
  "name": "Config",        // 菜单路由名称(必填)
  "title": "配置管理",      // 菜单显示名称(必填)
  "path": "/system/config", // 路由路径
  "component": "system/config/index", // 组件路径
  "redirect": "",          // 重定向路径
  "icon": "setting",       // 图标名称
  "permission": "system:config:list", // 权限标识
  "sort": 5,               // 排序值(0-9999)
  "hidden": 0,             // 是否隐藏(0-否,1-是)
  "alwaysShow": 0,         // 总是显示(0-否,1-是)
  "keepAlive": 0,          // 是否缓存(0-否,1-是)
  "target": "_self",       // 打开方式(_self,_blank)
  "status": 1              // 状态(0-禁用,1-启用)
}
```

### 响应结果

```json
{
  "code": 200,
  "msg": "创建菜单成功",
  "data": {
    "id": 11
  }
}
```

## 6. 编辑菜单

更新现有菜单信息。

### 请求信息

- **路径**: `/edit/:id`
- **方法**: `POST`
- **路径参数**:

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| id | number | 是 | 菜单ID |

- **请求体**:

```json
{
  "parentId": 1,           // 父菜单ID
  "name": "Config",        // 菜单路由名称
  "title": "系统配置",      // 菜单显示名称
  "path": "/system/config", // 路由路径
  "component": "system/config/index", // 组件路径
  "redirect": "",          // 重定向路径
  "icon": "edit",          // 图标名称
  "permission": "system:config:list", // 权限标识
  "sort": 4,               // 排序值
  "hidden": 0,             // 是否隐藏
  "alwaysShow": 0,         // 总是显示
  "keepAlive": 1,          // 是否缓存
  "target": "_self",       // 打开方式
  "status": 1              // 状态
}
```

### 响应结果

```json
{
  "code": 200,
  "msg": "更新菜单成功",
  "data": null
}
```

## 7. 删除菜单

删除指定ID的菜单（需确保无子菜单）。

### 请求信息

- **路径**: `/delete/:id`
- **方法**: `POST`
- **路径参数**:

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| id | number | 是 | 菜单ID |

### 响应结果

```json
{
  "code": 200,
  "msg": "删除菜单成功",
  "data": null
}
```

### 错误响应

```json
{
  "code": 400,
  "msg": "该菜单下有子菜单，请先删除子菜单",
  "data": null
}
```

## 8. 更新菜单状态

更新指定ID菜单的状态（启用/禁用）。

### 请求信息

- **路径**: `/status/:id`
- **方法**: `POST`
- **路径参数**:

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| id | number | 是 | 菜单ID |

- **请求体**:

```json
{
  "status": 1  // 菜单状态(0-禁用,1-启用)
}
```

### 响应结果

```json
{
  "code": 200,
  "msg": "更新菜单状态成功",
  "data": null
}
```

## 错误码说明

| 错误码 | 描述 |
|--------|------|
| 200 | 操作成功 |
| 400 | 请求参数错误 |
| 401 | 未授权，请重新登录 |
| 404 | 菜单不存在 |
| 500 | 服务器内部错误 |

## 注意事项

1. 创建或更新菜单时，如果设置了父菜单，必须确保父菜单存在
2. 不能将菜单的父菜单设置为自身或其子菜单（防止循环引用）
3. 路径必须唯一，不能与现有菜单重复
4. 删除菜单前必须先删除其所有子菜单