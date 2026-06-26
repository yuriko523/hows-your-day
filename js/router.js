/* ===== Hash 路由 ===== */

const Router = {
  currentView: null,  // 当前视图名称
  currentCleanup: null, // 清理函数

  init() {
    window.addEventListener('hashchange', () => this._handleRoute());
    // 初始路由
    this._handleRoute();
  },

  /** 跳转 */
  navigate(path) {
    window.location.hash = '#' + path;
  },

  _handleRoute() {
    const hash = window.location.hash.slice(1) || '/calendar';
    const [base, ...rest] = hash.split('/');

    // 清理旧视图
    if (this.currentCleanup) {
      this.currentCleanup();
      this.currentCleanup = null;
    }

    // 更新 Tab 高亮
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.route === '/' + base);
    });

    // 更新 Header 标题
    const headerTitle = document.getElementById('header-title');

    // 路由分发
    if (hash.startsWith('/day/')) {
      const dateStr = hash.replace('/day/', '');
      headerTitle.textContent = '记录详情';
      DayDetailView.render(dateStr);
      this.currentView = 'day-detail';
    } else if (hash === '/new') {
      headerTitle.textContent = '新建记录';
      FormView.render(null);
      this.currentView = 'form';
      this.currentCleanup = () => FormView.destroy();
    } else if (hash.startsWith('/edit/')) {
      const id = hash.replace('/edit/', '');
      headerTitle.textContent = '编辑记录';
      FormView.render(id);
      this.currentView = 'form';
      this.currentCleanup = () => FormView.destroy();
    } else if (hash === '/stats') {
      headerTitle.textContent = '统计';
      StatsView.render();
      this.currentView = 'stats';
    } else if (hash === '/settings') {
      headerTitle.textContent = '设置';
      this._renderSettings();
      this.currentView = 'settings';
    } else {
      // 默认：日历视图
      headerTitle.textContent = '便便记录';
      CalendarView.render();
      this.currentView = 'calendar';
    }
  },

  /** 设置页 */
  _renderSettings() {
    const main = document.getElementById('app-main');
    main.innerHTML = `
      <div class="page">
        <div class="settings-section">
          <h3>外观</h3>
          <div class="settings-item">
            <span class="settings-label">主题模式</span>
            <div class="theme-toggle">
              <button class="${Theme.get() === 'light' ? 'active' : ''}" data-theme-val="light">☀️ 浅色</button>
              <button class="${Theme.get() === 'auto' ? 'active' : ''}" data-theme-val="auto">🌗 自动</button>
              <button class="${Theme.get() === 'dark' ? 'active' : ''}" data-theme-val="dark">🌙 深色</button>
            </div>
          </div>
        </div>

        <div class="settings-section">
          <h3>数据管理</h3>
          <div class="settings-item" id="settings-export">
            <span class="settings-label">📤 导出数据</span>
            <span class="settings-value">JSON</span>
          </div>
          <div class="settings-item" id="settings-import">
            <span class="settings-label">📥 导入数据</span>
            <span class="settings-value">JSON</span>
          </div>
          <div class="settings-item" id="settings-clear" style="color:var(--color-danger)">
            <span class="settings-label">🗑️ 清除所有数据</span>
            <span class="settings-value"></span>
          </div>
        </div>

        <div class="settings-section">
          <h3>关于</h3>
          <div class="settings-item">
            <span class="settings-label">便便记录</span>
            <span class="settings-value">v1.0.0</span>
          </div>
          <div class="settings-item">
            <span class="settings-label">数据存储</span>
            <span class="settings-value">Cache API</span>
          </div>
        </div>
      </div>
    `;

    // 主题切换
    document.querySelectorAll('.theme-toggle button').forEach(btn => {
      btn.addEventListener('click', () => {
        Theme.set(btn.dataset.themeVal);
        document.querySelectorAll('.theme-toggle button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // 导出
    document.getElementById('settings-export').addEventListener('click', async () => {
      try {
        const records = await Store.getAll();
        const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pooplog-${DateUtil.today()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        Toast.show('导出成功');
      } catch (e) {
        Toast.show('导出失败');
      }
    });

    // 导入
    document.getElementById('settings-import').addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          const confirmed = await Modal.confirm(
            '导入数据',
            `即将导入 ${data.length} 条记录，这将覆盖现有所有数据，确认继续？`,
            { confirmText: '导入覆盖', confirmClass: 'danger' }
          );
          if (confirmed) {
            await Store.import(data);
            Toast.show('导入成功');
          }
        } catch (err) {
          Toast.show('导入失败：文件格式错误');
        }
      });
      input.click();
    });

    // 清除数据
    document.getElementById('settings-clear').addEventListener('click', async () => {
      const confirmed = await Modal.confirm(
        '清除所有数据',
        '此操作不可恢复！确定要删除所有记录吗？',
        { confirmText: '全部清除', confirmClass: 'danger' }
      );
      if (confirmed) {
        await Store.clear();
        Toast.show('已清除所有数据');
      }
    });

    main.classList.remove('view-enter');
    void main.offsetWidth;
    main.classList.add('view-enter');
  }
};
