import { t } from 'elysia';

// 不再需要菜单类型枚举，因为 AdminMenu 模型中没有 type 字段

// 创建菜单验证器
export const createMenuSchema = t.Object({
  parentId: t.Optional(
    t.Number({
      minimum: 0,
      error: '父级ID必须大于等于0',
    })
  ),
  name: t.String({
    minLength: 1,
    maxLength: 50,
    error: '菜单标识必须在1-50个字符之间',
  }),
  title: t.String({
    minLength: 1,
    maxLength: 50,
    error: '菜单名称必须在1-50个字符之间',
  }),
  path: t.Optional(
    t.String({
      maxLength: 100,
      error: '路由路径不能超过100个字符',
    })
  ),
  component: t.Optional(
    t.String({
      maxLength: 100,
      error: '组件路径不能超过100个字符',
    })
  ),
  redirect: t.Optional(
    t.String({
      maxLength: 100,
      error: '重定向路径不能超过100个字符',
    })
  ),
  icon: t.Optional(
    t.String({
      maxLength: 50,
      error: '图标名称不能超过50个字符',
    })
  ),

  permission: t.Optional(
    t.String({
      maxLength: 100,
      error: '权限标识不能超过100个字符',
    })
  ),
  sort: t.Optional(
    t.Number({
      minimum: 0,
      maximum: 9999,
      error: '排序值必须在0-9999之间',
    })
  ),
  hidden: t.Optional(
    t.Number({
      enum: [0, 1],
      error: '隐藏状态必须为0或1',
    })
  ),
  keepAlive: t.Optional(
    t.Number({
      enum: [0, 1],
      error: '缓存状态必须为0或1',
    })
  ),
  status: t.Optional(
    t.Number({
      enum: [0, 1],
      error: '菜单状态必须为0或1',
    })
  ),
});

// 更新菜单验证器（与创建菜单验证器相同）
export const updateMenuSchema = createMenuSchema;

// 更新菜单状态验证器
export const updateMenuStatusSchema = t.Object({
  status: t.Number({
    enum: [0, 1],
    error: '菜单状态必须为0或1',
  })
});

// 菜单查询参数验证器
export const menuQuerySchema = t.Object({
  page: t.Optional(
    t.Number({
      minimum: 1,
      error: '页码必须大于等于1',
    })
  ),
  pageSize: t.Optional(
    t.Number({
      minimum: 1,
      maximum: 100,
      error: '每页数量必须在1-100之间',
    })
  ),
  name: t.Optional(t.String()),
  status: t.Optional(
    t.Number({
      enum: [0, 1],
      error: '状态必须为0或1',
    })
  ),

});