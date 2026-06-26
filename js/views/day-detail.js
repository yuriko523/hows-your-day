/* ===== 单日记录列表 ===== */

const DayDetailView = {
  currentDate: '',

  async render(dateStr) {
    this.currentDate = dateStr;
    const main = document.getElementById('app-main');
    const { year, month, day } = DateUtil.parseDate(dateStr);

    main.innerHTML = `
      <div class="day-detail-header">
        <button class="back-btn" id="dd-back" aria-label="返回">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h2>${month}月${day}日 <span class="count" id="dd-count"></span></h2>
      </div>
      <div id="dd-list"></div>
    `;

    document.getElementById('dd-back').addEventListener('click', () => {
      Router.navigate('/calendar');
    });

    await this._loadRecords();

    main.classList.remove('view-enter');
    void main.offsetWidth;
    main.classList.add('view-enter');
  },

  async _loadRecords() {
    const records = await Store.getByDate(this.currentDate);
    const container = document.getElementById('dd-list');
    const countEl = document.getElementById('dd-count');

    countEl.textContent = `(${records.length})`;

    if (records.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <p>当天还没有记录</p>
          <p style="font-size:13px;color:var(--color-text-muted)">点击右下角 + 按钮添加</p>
        </div>
      `;
      return;
    }

    records.forEach(record => {
      const card = document.createElement('div');
      card.className = 'record-card';
      card.dataset.id = record.id;

      const bristol = BRISTOL_TYPES[record.bristolType - 1];
      const painColor2 = window.painColor ? window.painColor(record.painLevel) : '#64748b';

      card.innerHTML = `
        <div class="record-time">${record.time}</div>
        <div class="record-body">
          <div class="record-badge-row">
            <span class="bristol-badge">
              <svg width="12" height="12" viewBox="0 0 48 48">
                ${bristolSvg(record.bristolType, 'currentColor')}
              </svg>
              ${record.bristolType}型·${bristol.label}
            </span>
            <span class="pain-badge" style="background:${painColor2}20;color:${painColor2}">
              😣 ${record.painLevel}分
            </span>
          </div>
          <div class="record-notes">${this._escapeHtml(record.notes)}</div>
        </div>
        <button class="delete-btn" aria-label="删除">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      `;

      // 点击卡片 → 编辑
      card.addEventListener('click', (e) => {
        if (e.target.closest('.delete-btn')) return;
        Router.navigate(`/edit/${record.id}`);
      });

      // 删除按钮
      card.querySelector('.delete-btn').addEventListener('click', async (e) => {
        e.stopPropagation();
        const confirmed = await Modal.confirm(
          '删除记录',
          `确定要删除 ${record.date} ${record.time} 这条记录吗？`,
          { confirmText: '删除', confirmClass: 'danger' }
        );
        if (confirmed) {
          try {
            await Store.remove(record.id);
            Toast.show('已删除');
            await this._loadRecords();
          } catch (err) {
            Toast.show('删除失败');
          }
        }
      });

      container.appendChild(card);
    });
  },

  _escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
};
