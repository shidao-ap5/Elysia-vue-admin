# 网站配置 API 文档

## 概述

网站配置API提供了获取网站基本信息的接口，包括网站名称、Logo、登录背景图等配置信息。这些配置存储在数据库的`ely_config`表中，可以通过后台管理系统进行修改。

## API 接口

### 1. 获取网站配置信息

**请求方式**：`GET`

**请求路径**：`/api/config`

**描述**：获取网站的基本配置信息，包括名称、Logo、登录背景图等。

**请求参数**：无

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "name": "Elysia-vue-admin管理系统",
    "logo": "/assets/logo.png",
    "loginBg": "/assets/login-bg.jpg",
    "copyright": "© 2025 Elysia-vue-admin All Rights Reserved.",
    "icp": "京ICP备XXXXXXXX号",
    "description": "基于Elysia.js和Vue的高性能后台管理系统",
    "keywords": "Elysia,Vue,Admin,后台管理,Bun",
    "ui": {
      "showTabs": true,
      "showBreadcrumb": true
    },
    "security": {
      "captcha": {
        "admin": false,
        "user": true
      }
    }
  },
  "msg": "获取网站配置成功"
}
```

**响应字段说明**：

| 字段名 | 类型 | 描述 |
| ----- | ---- | ---- |
| name | string | 网站名称 |
| logo | string | 网站Logo图片路径 |
| loginBg | string | 登录页面背景图片路径 |
| copyright | string | 版权信息 |
| icp | string | ICP备案号 |
| description | string | 网站描述 |
| keywords | string | 网站关键词 |
| ui.showTabs | boolean | 是否显示多标签页 |
| ui.showBreadcrumb | boolean | 是否显示面包屑导航 |
| security.captcha.admin | boolean | 后台管理登录是否启用验证码 |
| security.captcha.user | boolean | 前台用户登录是否启用验证码 |

### 2. 获取验证码配置

**请求方式**：`GET`

**请求路径**：`/api/config/captcha`

**描述**：获取验证码相关配置信息，包括后台和前台验证码开关状态及其他设置。

**请求参数**：无

**响应示例**：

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
      "expiry": 300,
      "length": 4,
      "type": "number"
    }
  },
  "msg": "获取验证码配置成功"
}
```

**响应字段说明**：

| 字段名 | 类型 | 描述 |
| ----- | ---- | ---- |
| admin.enabled | boolean | 后台管理登录是否启用验证码 |
| user.enabled | boolean | 前台用户登录是否启用验证码 |
| settings.expiry | number | 验证码有效期(秒) |
| settings.length | number | 验证码长度 |
| settings.type | string | 验证码类型(number/letter/mixed) |

### 3. 获取首页配置信息

**请求方式**：`GET`

**请求路径**：`/api/index/config`

**描述**：获取首页所需的基本配置信息，主要用于前端页面初始化。

**请求参数**：无

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "site": {
      "name": "Elysia-vue-admin管理系统",
      "logo": "/assets/logo.png",
      "loginBg": "/assets/login-bg.jpg",
      "copyright": "© 2025 Elysia-vue-admin All Rights Reserved.",
      "icp": "京ICP备XXXXXXXX号"
    }
  },
  "msg": "获取网站配置成功"
}
```

**响应字段说明**：

| 字段名 | 类型 | 描述 |
| ----- | ---- | ---- |
| site.name | string | 网站名称 |
| site.logo | string | 网站Logo图片路径 |
| site.loginBg | string | 登录页面背景图片路径 |
| site.copyright | string | 版权信息 |
| site.icp | string | ICP备案号 |

## 数据库配置

网站配置信息存储在`ely_config`表中，相关字段如下：

| key | 描述 | 默认值 |
| --- | ---- | ----- |
| system.name | 系统名称 | Elysia-vue-admin管理系统 |
| site.logo | 网站Logo | /assets/logo.png |
| site.login_bg | 登录背景图 | /assets/login-bg.jpg |
| site.copyright | 版权信息 | © 2025 Elysia-vue-admin All Rights Reserved. |
| site.icp | ICP备案 | 京ICP备XXXXXXXX号 |
| site.description | 网站描述 | 基于Elysia.js和Vue的高性能后台管理系统 |
| site.keywords | 网站关键词 | Elysia,Vue,Admin,后台管理,Bun |
| site.show_tabs | 显示标签页 | true |
| site.show_breadcrumb | 显示面包屑 | true |
| captcha.admin.enabled | 后台验证码开关 | false |
| captcha.user.enabled | 前台验证码开关 | true |
| captcha.expiry | 验证码有效期(秒) | 300 |
| captcha.length | 验证码长度 | 4 |
| captcha.type | 验证码类型 | number |

## 使用示例

### 前端获取网站配置

```javascript
// 使用axios获取网站配置
async function getSiteConfig() {
  try {
    const response = await axios.get('/api/config');
    if (response.data.code === 200) {
      // 设置网站标题
      document.title = response.data.data.name;
      
      // 设置网站Logo
      const logoElement = document.getElementById('site-logo');
      if (logoElement) {
        logoElement.src = response.data.data.logo;
      }
      
      // 设置登录背景
      const loginBgElement = document.getElementById('login-bg');
      if (loginBgElement) {
        loginBgElement.style.backgroundImage = `url(${response.data.data.loginBg})`;
      }
      
      // 设置版权信息
      const copyrightElement = document.getElementById('copyright');
      if (copyrightElement) {
        copyrightElement.textContent = response.data.data.copyright;
      }
    }
  } catch (error) {
    console.error('获取网站配置失败:', error);
  }
}

// 页面加载时获取配置
window.onload = getSiteConfig;

// 检查是否需要显示验证码
async function checkCaptchaStatus() {
  try {
    const response = await axios.get('/api/config/captcha');
    if (response.data.code === 200) {
      const { admin, user } = response.data.data;
      
      // 根据后台验证码配置显示或隐藏验证码输入框
      if (window.location.pathname.includes('/admin/login')) {
        const captchaContainer = document.getElementById('admin-captcha-container');
        if (captchaContainer) {
          captchaContainer.style.display = admin.enabled ? 'block' : 'none';
        }
      }
      
      // 根据前台验证码配置显示或隐藏验证码输入框
      if (window.location.pathname.includes('/login')) {
        const captchaContainer = document.getElementById('user-captcha-container');
        if (captchaContainer) {
          captchaContainer.style.display = user.enabled ? 'block' : 'none';
        }
      }
    }
  } catch (error) {
    console.error('获取验证码配置失败:', error);
  }
}
```