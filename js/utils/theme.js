/* ===== 主题切换 ===== */

const Theme = {
  key: 'pooplog-theme',

  init() {
    const saved = localStorage.getItem(this.key);
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }
    // 监听系统变化
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (!localStorage.getItem(this.key)) {
        document.documentElement.removeAttribute('data-theme');
      }
    });
  },

  get() {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark') return 'dark';
    if (attr === 'light') return 'light';
    return 'auto';
  },

  set(mode) {
    if (mode === 'auto') {
      localStorage.removeItem(this.key);
      document.documentElement.removeAttribute('data-theme');
    } else {
      localStorage.setItem(this.key, mode);
      document.documentElement.setAttribute('data-theme', mode);
    }
  }
};
