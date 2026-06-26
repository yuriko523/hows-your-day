/* ===== 应用入口 ===== */

(async function() {
  'use strict';

  // 主题初始化
  Theme.init();

  // PWA 安装提示
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    // 如果需要，可以在设置页添加「安装到桌面」按钮
    console.log('[PWA] 可安装');
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    console.log('[PWA] 已安装');
  });

  // 注册 Service Worker
  if ('serviceWorker' in navigator) {
    try {
      const swPath = 'sw.js';
      await navigator.serviceWorker.register(swPath);
      console.log('[SW] 注册成功');
    } catch (err) {
      console.warn('[SW] 注册失败:', err);
    }
  }

  // FAB 按钮
  document.getElementById('btn-fab').addEventListener('click', () => {
    Router.navigate('/new');
  });

  // Tab 按钮
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Router.navigate(btn.dataset.route);
    });
  });

  // 启动路由
  Router.init();
})();
