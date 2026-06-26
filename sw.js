/* ===== Service Worker ===== */

const CACHE_NAME = 'pooplog-static-v1';

// 自动检测部署路径
const BASE = self.location.pathname.replace(/\/sw\.js$/, '') || '';

const PRECACHE_URLS = [
  `${BASE}/`,
  `${BASE}/index.html`,
  `${BASE}/manifest.json`,
  `${BASE}/favicon.svg`,
  `${BASE}/css/variables.css`,
  `${BASE}/css/reset.css`,
  `${BASE}/css/layout.css`,
  `${BASE}/css/calendar.css`,
  `${BASE}/css/day-detail.css`,
  `${BASE}/css/form.css`,
  `${BASE}/css/components.css`,
  `${BASE}/js/utils/date.js`,
  `${BASE}/js/utils/theme.js`,
  `${BASE}/js/store.js`,
  `${BASE}/js/components/toast.js`,
  `${BASE}/js/components/modal.js`,
  `${BASE}/js/components/bristol-scale.js`,
  `${BASE}/js/components/pain-scale.js`,
  `${BASE}/js/views/calendar.js`,
  `${BASE}/js/views/day-detail.js`,
  `${BASE}/js/views/form.js`,
  `${BASE}/js/router.js`,
  `${BASE}/js/app.js`
];

// 安装：预缓存所有静态资源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// 激活：清理旧缓存
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(name => {
          if (name !== CACHE_NAME && name !== 'pooplog-data') {
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 请求拦截：Cache-first
self.addEventListener('fetch', event => {
  // 只处理 GET 请求
  if (event.request.method !== 'GET') return;

  // 忽略浏览器扩展等非必要请求
  if (!event.request.url.startsWith(self.location.origin)) return;

  // 数据缓存（pooplog-data）由主线程直接管理，SW 不干预
  if (event.request.url.includes('pooplog-data')) return;

  event.respondWith(
    caches.match(event.request)
      .then(cached => {
        if (cached) return cached;

        return fetch(event.request).then(response => {
          // 只缓存合法响应
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, clone);
          });
          return response;
        }).catch(() => {
          // 离线且无缓存：返回 fallback
          if (event.request.mode === 'navigate') {
            return caches.match(`${BASE}/index.html`);
          }
          return new Response('离线不可用', { status: 503 });
        });
      })
  );
});
