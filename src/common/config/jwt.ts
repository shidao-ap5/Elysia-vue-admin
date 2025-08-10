/**
 * JWT配置
 * 集中管理所有JWT相关的配置参数
 */

// JWT访问令牌配置
export const jwtConfig = {
  name: 'jwt',
  secret: process.env.JWT_SECRET || 'your_jwt_secret_change_this',
  exp: process.env.JWT_EXPIRES_IN || '2h',
};

// JWT刷新令牌配置
export const refreshJwtConfig = {
  name: 'refreshJwt',
  secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'your_jwt_secret_change_this',
  exp: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};

// JWT黑名单配置
export const jwtBlacklistConfig = {
  // 访问令牌过期时间(秒)
  tokenExpiry: 7200, // 2小时
  // 刷新令牌过期时间(秒)
  refreshTokenExpiry: 604800, // 7天
  // Redis键前缀
  adminTokenPrefix: 'token:admin:blacklist:',
  userTokenPrefix: 'token:user:blacklist:'
};