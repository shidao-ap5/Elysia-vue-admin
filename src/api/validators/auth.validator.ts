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
});

// 注册验证器
export const registerSchema = t.Object({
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
  email: t.Optional(
    t.String({
      format: 'email',
      error: '邮箱格式不正确',
    })
  ),
  nickname: t.Optional(
    t.String({
      maxLength: 50,
      error: '昵称不能超过50个字符',
    })
  ),
  realName: t.Optional(
    t.String({
      maxLength: 50,
      error: '真实姓名不能超过50个字符',
    })
  ),
  captcha: t.Optional(t.String()),
  captchaId: t.Optional(t.String()),
});

// 刷新Token验证器
export const refreshTokenSchema = t.Object({
  refreshToken: t.String(),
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
});

// 更新用户信息验证器
export const updateProfileSchema = t.Object({
  nickname: t.Optional(
    t.String({
      maxLength: 50,
      error: '昵称不能超过50个字符',
    })
  ),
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
  gender: t.Optional(
    t.Number({
      enum: [0, 1, 2],
      error: '性别必须为0、1或2',
    })
  ),
  birthday: t.Optional(t.String()),
  avatar: t.Optional(t.String()),
});