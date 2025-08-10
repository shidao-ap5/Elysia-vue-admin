import * as crypto from 'crypto';

/**
 * 哈希密码
 * @param password 明文密码
 * @returns 哈希后的密码
 */
export function hashPassword(password: string): string {
  // 生成随机盐值
  const salt = crypto.randomBytes(16).toString('hex');
  
  // 使用PBKDF2算法进行密码哈希
  const hash = crypto.pbkdf2Sync(
    password,
    salt,
    10000, // 迭代次数
    64,    // 密钥长度
    'sha512'
  ).toString('hex');
  
  // 返回格式: 迭代次数:盐值:哈希值
  return `pbkdf2:sha512:10000:${salt}:${hash}`;
}

/**
 * 验证密码
 * @param password 明文密码
 * @param hashedPassword 哈希后的密码
 * @returns 是否匹配
 */
export function verifyPassword(password: string, hashedPassword: string): boolean {
  try {
    // 解析哈希字符串
    const [algorithm, hashAlgorithm, iterations, salt, storedHash] = hashedPassword.split(':');
    
    if (algorithm !== 'pbkdf2' || !salt || !storedHash || !iterations) {
      return false;
    }
    
    // 使用相同的参数计算哈希
    const hash = crypto.pbkdf2Sync(
      password,
      salt,
      parseInt(iterations, 10),
      64,
      'sha512'
    ).toString('hex');
    
    // 比较计算的哈希和存储的哈希
    return storedHash === hash;
  } catch (error) {
    console.error('密码验证错误:', error);
    return false;
  }
}

/**
 * 生成随机字符串
 * @param length 字符串长度
 * @param charset 字符集，默认为十六进制字符
 * @returns 随机字符串
 */
export function generateRandomString(length: number, charset?: string): string {
  if (!charset) {
    // 默认行为：生成十六进制字符串
    const bytes = crypto.randomBytes(Math.ceil(length / 2));
    return bytes.toString('hex').slice(0, length);
  }
  
  // 使用自定义字符集
  const chars = charset;
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = crypto.randomInt(0, chars.length);
    result += chars[randomIndex];
  }
  return result;
}

/**
 * 生成安全的JWT密钥
 * @returns 随机密钥
 */
export function generateSecureKey(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * AES加密
 * @param text 明文
 * @param secretKey 密钥
 * @returns 加密后的文本
 */
export function encryptAES(text: string, secretKey: string): string {
  try {
    const key = crypto.createHash('sha256').update(secretKey).digest('hex').substring(0, 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key), iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error('AES加密错误:', error);
    throw error;
  }
}

/**
 * AES解密
 * @param encryptedText 加密后的文本
 * @param secretKey 密钥
 * @returns 解密后的明文
 */
export function decryptAES(encryptedText: string, secretKey: string): string {
  try {
    const [ivHex, encrypted] = encryptedText.split(':');
    
    const key = crypto.createHash('sha256').update(secretKey).digest('hex').substring(0, 32);
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), iv);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('AES解密错误:', error);
    throw error;
  }
}