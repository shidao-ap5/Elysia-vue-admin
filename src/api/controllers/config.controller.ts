import { Elysia } from 'elysia';
import { success } from '../../common/utils/response';
import { getConfig } from '../../common/utils/config';

/**
 * 网站配置控制器
 * 提供网站基本配置信息的API
 */
export const configController = new Elysia({ prefix: '/config' })
  // 获取网站基本信息
  .get('/', async () => {
    try {
      // 从数据库获取网站配置
      const [
        name,
        logo,
        loginBg,
        copyright,
        icp,
        description,
        keywords,
        showTabs,
        showBreadcrumb,
        // 验证码配置
        adminCaptchaEnabled,
        userCaptchaEnabled
      ] = await Promise.all([
        getConfig('system.name', 'Elysia-vue-admin管理系统'),
        getConfig('site.logo', '/assets/logo.png'),
        getConfig('site.login_bg', '/assets/login-bg.jpg'),
        getConfig('site.copyright', '© 2025 Elysia-vue-admin All Rights Reserved.'),
        getConfig('site.icp', ''),
        getConfig('site.description', ''),
        getConfig('site.keywords', ''),
        getConfig('site.show_tabs', true),
        getConfig('site.show_breadcrumb', true),
        // 验证码配置
        getConfig('captcha.admin.enabled', false),
        getConfig('captcha.user.enabled', true)
      ]);

      // 返回网站配置信息
      return success({
        name,
        logo,
        loginBg,
        copyright,
        icp,
        description,
        keywords,
        ui: {
          showTabs,
          showBreadcrumb
        },
        security: {
          captcha: {
            admin: adminCaptchaEnabled,
            user: userCaptchaEnabled
          }
        }
      }, '获取网站配置成功');
    } catch (error) {
      console.error('获取网站配置失败:', error);
      // 返回默认配置
      return success({
        name: 'Elysia-vue-admin管理系统',
        logo: '/assets/logo.png',
        loginBg: '/assets/login-bg.jpg',
        copyright: '© 2025 Elysia-vue-admin All Rights Reserved.',
        icp: '',
        description: '',
        keywords: '',
        ui: {
          showTabs: true,
          showBreadcrumb: true
        },
        security: {
          captcha: {
            admin: false,
            user: true
          }
        }
      }, '获取默认网站配置');
    }
  })
  