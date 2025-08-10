import { JWTPayloadSpec } from '@elysiajs/jwt';

/**
 * 管理员JWT载荷
 */
export interface AdminJwtPayload extends JWTPayloadSpec {
  id: number;
  username: string;
  roles?: string[];
  isAdmin: true;
}

/**
 * 用户JWT载荷
 */
export interface UserJwtPayload extends JWTPayloadSpec {
  id: number;
  username: string;
  groups?: string[];
  isAdmin: false;
}

/**
 * 统一JWT载荷类型
 */
export type JwtPayload = AdminJwtPayload | UserJwtPayload;

/**
 * 登录请求参数
 */
export interface LoginRequest {
  username: string;
  password: string;
  captcha?: string;
  captchaId?: string;
}

/**
 * 注册请求参数
 */
export interface RegisterRequest {
  username: string;
  password: string;
  email?: string;
  nickname?: string;
  realName?: string;
  captcha?: string;
  captchaId?: string;
}

/**
 * 刷新Token请求参数
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * 修改密码请求参数
 */
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

/**
 * 登录响应
 */
export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: {
    id: number;
    username: string;
    [key: string]: any;
  };
}

/**
 * 刷新Token响应
 */
export interface RefreshTokenResponse {
  token: string;
}

/**
 * Elysia上下文类型扩展
 */
declare module 'elysia' {
  interface Context {
    user?: JwtPayload;
  }
}