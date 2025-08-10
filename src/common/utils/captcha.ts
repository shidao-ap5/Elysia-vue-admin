import { createCanvas } from 'canvas';

/**
 * 生成图像验证码
 * @param text 验证码文本
 * @param width 图像宽度
 * @param height 图像高度
 * @returns Base64编码的图像数据
 */
export function generateCaptchaImage(text: string, width = 120, height = 40): string {
  // 创建画布
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // 设置背景
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, width, height);

  // 添加噪点
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = getRandomColor();
    ctx.beginPath();
    ctx.arc(
      Math.random() * width,
      Math.random() * height,
      Math.random() * 2,
      0,
      2 * Math.PI
    );
    ctx.fill();
  }

  // 添加干扰线
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = getRandomColor();
    ctx.lineWidth = Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(Math.random() * width, Math.random() * height);
    ctx.lineTo(Math.random() * width, Math.random() * height);
    ctx.stroke();
  }

  // 绘制验证码文字
  const fontSize = Math.floor(height * 0.6);
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const charWidth = width / text.length;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const x = charWidth * i + charWidth / 2;
    const y = height / 2;
    
    // 随机旋转角度
    const rotation = (Math.random() - 0.5) * 0.4;
    
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // 随机颜色
    ctx.fillStyle = getRandomColor();
    ctx.fillText(char, 0, 0);
    
    ctx.restore();
  }

  // 转换为Base64
  return canvas.toDataURL('image/png');
}

/**
 * 生成随机颜色
 */
function getRandomColor(): string {
  const colors = [
    '#2c3e50', '#3498db', '#9b59b6', '#e74c3c',
    '#f39c12', '#1abc9c', '#34495e', '#e67e22'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * 生成验证码文本
 * @param length 长度
 * @param type 类型：number, letter, mixed
 */
export function generateCaptchaText(length: number = 4, type: string = 'number'): string {
  let chars = '';
  
  switch (type) {
    case 'letter':
      chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZ'; // 排除容易混淆的字母
      break;
    case 'mixed':
      chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZ0123456789';
      break;
    case 'number':
    default:
      chars = '0123456789';
      break;
  }
  
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  
  return result;
}