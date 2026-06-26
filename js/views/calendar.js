/* ===== 月视图日历 ===== */

const CalendarView = {
  currentYear: 0,
  currentMonth: 0,

  async render() {
    const now = new Date();
    this.currentYear = now.getFullYear();
    this.currentMonth = now.getMonth() + 1;

    return this._renderMonth();
  },

  async _renderMonth() {
    const main = document.getElementById('app-main');
    main.innerHTML = '';

    // Header
    const header = document.createElement('div');
    header.className = 'calendar-header';
    header.innerHTML = `
      <h2 id="cal-title">${DateUtil.monthLabel(this.currentYear, this.currentMonth)}</h2>
      <div class="calendar-nav">
        <button id="cal-prev" aria-label="上个月">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button id="cal-next" aria-label="下个月">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    `;
    main.appendChild(header);

    // Weekday row
    const weekRow = document.createElement('div');
    weekRow.className = 'weekday-row';
    ['日', '一', '二', '三', '四', '五', '六'].forEach(w => {
      const span = document.createElement('span');
      span.textContent = w;
      weekRow.appendChild(span);
    });
    main.appendChild(weekRow);

    // Grid container
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    grid.id = 'calendar-grid';
    main.appendChild(grid);

    // Stats
    const stats = document.createElement('div');
    stats.className = 'calendar-stats';
    stats.id = 'cal-stats';
    main.appendChild(stats);

    // 导航事件
    document.getElementById('cal-prev').addEventListener('click', () => {
      this.currentMonth--;
      if (this.currentMonth < 1) { this.currentMonth = 12; this.currentYear--; }
      this._renderMonth();
    });
    document.getElementById('cal-next').addEventListener('click', () => {
      this.currentMonth++;
      if (this.currentMonth > 12) { this.currentMonth = 1; this.currentYear++; }
      this._renderMonth();
    });

    // 加载数据并渲染
    const cells = DateUtil.getMonthGrid(this.currentYear, this.currentMonth);
    const datesWithRecords = await Store.getDatesWithRecords(this.currentYear, this.currentMonth);
    const dateSet = new Set(datesWithRecords);

    cells.forEach(cell => {
      const div = document.createElement('div');
      div.className = 'calendar-day';
      if (!cell.isCurrentMonth) div.classList.add('other-month');
      if (cell.isToday) div.classList.add('today');
      div.dataset.date = cell.dateStr;

      const num = document.createElement('span');
      num.textContent = cell.day;
      div.appendChild(num);

      if (dateSet.has(cell.dateStr)) {
        const dot = document.createElement('span');
        dot.className = 'dot';
        div.appendChild(dot);
      }

      div.addEventListener('click', () => {
        Router.navigate(`/day/${cell.dateStr}`);
      });

      grid.appendChild(div);
    });

    // 本月统计
    const count = dateSet.size;
    stats.textContent = count > 0 ? `本月 ${count} 天有记录` : '本月暂无记录';

    main.classList.remove('view-enter');
    void main.offsetWidth;
    main.classList.add('view-enter');
  }
};
