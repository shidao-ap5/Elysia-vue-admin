import { t } from 'elysia';

// 登录验证器
export const loginSchema = t.Object({
  username: t.String({
    minLength: 3,
    maxLength: 50,
    error: '用户名必须在3-50个字符之间',
  }),
  password: t.String({
    minLength: 6,
    maxLength: 50,
    error: '密码必须在6-50个字符之间',
  }),
  captcha: t.Optional(t.String()),
  captchaId: t.Optional(t.String()),
}, {
  error: '请提供有效的用户名和密码' // 整个对象的错误消息
});

// 刷新Token验证器
export const refreshTokenSchema = t.Object({
  refreshToken: t.String({
    error: '请提供有效的刷新令牌'
  }),
}, {
  error: '请提供有效的刷新令牌'
});

// 修改密码验证器
export const changePasswordSchema = t.Object({
  oldPassword: t.String({
    minLength: 6,
    maxLength: 50,
    error: '原密码必须在6-50个字符之间',
  }),
  newPassword: t.String({
    minLength: 6,
    maxLength: 50,
    error: '新密码必须在6-50个字符之间',
  }),
}, {
  error: '请提供有效的原密码和新密码'
});

// 创建管理员验证器
export const createAdminSchema = t.Object({
  username: t.String({
    minLength: 3,
    maxLength: 50,
    error: '用户名必须在3-50个字符之间',
  }),
  password: t.String({
    minLength: 6,
    maxLength: 50,
    error: '密码必须在6-50个字符之间',
  }),
  realName: t.Optional(
    t.String({
      maxLength: 50,
      error: '真实姓名不能超过50个字符',
    })
  ),
  email: t.Optional(
    t.String({
      format: 'email',
      error: '邮箱格式不正确',
    })
  ),
  phone: t.Optional(
    t.String({
      pattern: '^1[3-9]\\d{9}$',
      error: '手机号格式不正确',
    })
  ),
  status: t.Optional(
    t.Number({
      enum: [0, 1],
      error: '状态必须为0或1',
    })
  ),
  remark: t.Optional(
    t.String({
      maxLength: 255,
      error: '备注不能超过255个字符',
    })
  ),
  roleIds: t.Optional(
    t.Array(
      t.Number(),
      {
        error: '角色ID必须为数字数组',
      }
    )
  ),
}, {
  error: '请提供有效的管理员信息'
});

// 更新管理员验证器
export const updateAdminSchema = t.Object({
  realName: t.Optional(
    t.String({
      maxLength: 50,
      error: '真实姓名不能超过50个字符',
    })
  ),
  email: t.Optional(
    t.String({
      format: 'email',
      error: '邮箱格式不正确',
    })
  ),
  phone: t.Optional(
    t.String({
      pattern: '^1[3-9]\\d{9}$',
      error: '手机号格式不正确',
    })
  ),
  status: t.Optional(
    t.Number({
      enum: [0, 1],
      error: '状态必须为0或1',
    })
  ),
  remark: t.Optional(
    t.String({
      maxLength: 255,
      error: '备注不能超过255个字符',
    })
  ),
  roleIds: t.Optional(
    t.Array(
      t.Number(),
      {
        error: '角色ID必须为数字数组',
      }
    )
  ),
}, {
  error: '请提供有效的管理员信息'
});

// 管理员查询参数验证器
export const adminQuerySchema = t.Object({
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
  username: t.Optional(t.String()),
  status: t.Optional(
    t.Number({
      enum: [0, 1],
      error: '状态必须为0或1',
    })
  ),
  roleId: t.Optional(t.Number()),
}, {
  error: '查询参数格式不正确'
});