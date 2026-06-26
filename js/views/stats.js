/* ===== 统计页 ===== */

const StatsView = {
  filters: {
    dateRange: 'all',        // 'this-month' | 'last-3' | 'all'
    bristolTypes: [1,2,3,4,5,6,7],
    painMin: 1,
    painMax: 10
  },

  async render() {
    const main = document.getElementById('app-main');
    main.innerHTML = `
      <div class="stats-page">
        <!-- 筛选栏 -->
        <div class="stats-filters" id="stats-filters">
          <div class="filter-row">
            <span class="filter-label">范围</span>
            <select class="filter-date-select" id="filter-range">
              <option value="all">全部时间</option>
              <option value="this-month">本月</option>
              <option value="last-3">近 3 个月</option>
            </select>
            <button class="filter-btn" id="filter-apply">应用</button>
          </div>
          <div class="filter-row">
            <span class="filter-label">形态</span>
            <div class="bristol-chips" id="filter-bristol"></div>
          </div>
          <div class="filter-row">
            <span class="filter-label">疼痛</span>
            <div class="pain-range-group">
              <input type="number" id="filter-pain-min" min="1" max="10" value="1">
              <span class="range-sep">—</span>
              <input type="number" id="filter-pain-max" min="1" max="10" value="10">
            </div>
          </div>
        </div>

        <div id="stats-content"></div>
      </div>
    `;

    // 渲染形态芯片
    const chipsContainer = document.getElementById('filter-bristol');
    for (let t = 1; t <= 7; t++) {
      const chip = document.createElement('button');
      chip.className = `bristol-chip active${t === 1 ? '' : ''}`;
      chip.dataset.type = t;
      chip.style.background = BRISTOL_TYPES[t-1].color;
      chip.textContent = t;
      chip.addEventListener('click', () => {
        chip.classList.toggle('active');
        this.filters.bristolTypes[t-1] = chip.classList.contains('active') ? t : null;
        this.filters.bristolTypes = this.filters.bristolTypes.filter(Boolean);
        if (this.filters.bristolTypes.length === 0) {
          chip.classList.add('active');
          this.filters.bristolTypes = [t];
        }
      });
      chipsContainer.appendChild(chip);
    }

    // 筛选事件
    document.getElementById('filter-range').addEventListener('change', (e) => {
      this.filters.dateRange = e.target.value;
    });

    document.getElementById('filter-pain-min').addEventListener('change', (e) => {
      const val = Math.max(1, Math.min(10, parseInt(e.target.value) || 1));
      this.filters.painMin = val;
      e.target.value = val;
    });

    document.getElementById('filter-pain-max').addEventListener('change', (e) => {
      const val = Math.max(1, Math.min(10, parseInt(e.target.value) || 10));
      this.filters.painMax = val;
      e.target.value = val;
    });

    document.getElementById('filter-apply').addEventListener('click', () => {
      this._renderContent();
    });

    // 初始渲染
    this._renderContent();

    main.classList.remove('view-enter');
    void main.offsetWidth;
    main.classList.add('view-enter');
  },

  /* ===== 数据聚合 ===== */

  _applyFilters(records) {
    const { dateRange, bristolTypes, painMin, painMax } = this.filters;
    const now = new Date();

    return records.filter(r => {
      // 日期筛选
      if (dateRange === 'this-month') {
        const d = new Date(r.date + 'T00:00:00');
        if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return false;
      } else if (dateRange === 'last-3') {
        const d = new Date(r.date + 'T00:00:00');
        const threeMonthsAgo = new Date(now);
        threeMonthsAgo.setMonth(now.getMonth() - 3);
        if (d < threeMonthsAgo) return false;
      }

      // Bristol 形态
      if (!bristolTypes.includes(r.bristolType)) return false;

      // 疼痛等级
      if (r.painLevel < painMin || r.painLevel > painMax) return false;

      return true;
    });
  },

  _aggregate(records) {
    // 1. 概览
    const total = records.length;
    const typeCounts = {};
    let totalPain = 0;
    const dateSet = new Set();
    records.forEach(r => {
      typeCounts[r.bristolType] = (typeCounts[r.bristolType] || 0) + 1;
      totalPain += r.painLevel;
      dateSet.add(r.date);
    });

    let mostCommonType = 0, maxCount = 0;
    for (const [type, count] of Object.entries(typeCounts)) {
      if (count > maxCount) { maxCount = count; mostCommonType = parseInt(type); }
    }

    const avgPain = total > 0 ? (totalPain / total).toFixed(1) : '—';
    const monthlyDays = dateSet.size;

    // 2. Bristol 分布
    const distribution = [];
    for (let t = 1; t <= 7; t++) {
      distribution.push({ type: t, count: typeCounts[t] || 0 });
    }
    const maxDistCount = Math.max(...distribution.map(d => d.count), 1);

    // 3. 疼痛趋势 (按周聚合)
    const painByWeek = {};
    records.forEach(r => {
      const d = new Date(r.date + 'T00:00:00');
      // 获取周一的日期
      const weekday = d.getDay();
      const monday = new Date(d);
      monday.setDate(d.getDate() - weekday + (weekday === 0 ? -6 : 1));
      const key = DateUtil.toDateStr(monday);

      if (!painByWeek[key]) painByWeek[key] = { pain: 0, count: 0, date: key };
      painByWeek[key].pain += r.painLevel;
      painByWeek[key].count++;
    });

    const painTrend = Object.values(painByWeek)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(w => ({ date: w.date, avgPain: Math.round((w.pain / w.count) * 10) / 10 }));

    // 4. 热力日历 (按月分组)
    const monthMap = {};
    records.forEach(r => {
      const key = r.date.slice(0, 7); // "2026-06"
      if (!monthMap[key]) monthMap[key] = {};
      monthMap[key][r.date] = (monthMap[key][r.date] || 0) + 1;
    });

    const heatmap = Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, days]) => {
        const [y, m] = month.split('-').map(Number);
        return { year: y, month: m, days };
      });

    // 只取最近的 6 个月
    const recentHeatmap = heatmap.slice(-6);

    return { total, mostCommonType, avgPain, monthlyDays, distribution, maxDistCount, painTrend, heatmap: recentHeatmap };
  },

  /* ===== 渲染 ===== */

  async _renderContent() {
    const allRecords = await Store.getAll();
    const filtered = this._applyFilters(allRecords);
    const container = document.getElementById('stats-content');

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="stats-empty">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          <p>暂无匹配的记录</p>
          <p style="font-size:13px">试试调整筛选条件或添加新记录</p>
        </div>
      `;
      return;
    }

    const data = this._aggregate(filtered);

    container.innerHTML = `
      <!-- 概览卡片 -->
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-number">${data.total}</div>
          <div class="stat-label">总记录数</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">${data.monthlyDays}</div>
          <div class="stat-label">有记录天数</div>
        </div>
        <div class="stat-card">
          <div class="stat-number pain">${data.avgPain}</div>
          <div class="stat-label">平均疼痛</div>
          <div class="stat-sub">${data.total > 0 ? '1–10 分' : ''}</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">${data.mostCommonType}</div>
          <div class="stat-label">最常见类型</div>
          <div class="stat-sub">${data.mostCommonType ? BRISTOL_TYPES[data.mostCommonType - 1]?.label : ''}</div>
        </div>
      </div>

      <!-- 形态分布 -->
      <div class="chart-section" id="chart-distribution">
        <h3><span class="chart-emoji">📊</span>便便形态分布</h3>
        <div class="bar-chart" id="bar-chart"></div>
      </div>

      <!-- 疼痛趋势 -->
      <div class="chart-section" id="chart-trend">
        <h3><span class="chart-emoji">📈</span>疼痛趋势</h3>
        <div class="canvas-wrap">
          <canvas id="trend-canvas" height="200"></canvas>
        </div>
      </div>

      <!-- 热力日历 -->
      <div class="chart-section" id="chart-heatmap">
        <h3><span class="chart-emoji">🗓️</span>月度热力日历</h3>
        <div id="heatmap-container"></div>
      </div>
    `;

    // 渲染条形图
    this._renderBarChart(data.distribution, data.maxDistCount);

    // 渲染折线图
    this._renderLineChart(data.painTrend);

    // 渲染热力日历
    this._renderHeatmap(data.heatmap);
  },

  /* ─── 条形图 ─── */
  _renderBarChart(distribution, maxCount) {
    const container = document.getElementById('bar-chart');
    const colors = ['#5b8cac','#6ba3c7','#7cb8d4','#4db6ac','#81c784','#a5d6a7','#c8e6c9'];

    distribution.forEach(item => {
      const pct = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
      const row = document.createElement('div');
      row.className = 'bar-row';
      row.innerHTML = `
        <span class="bar-label" style="color:${colors[item.type-1]}">${item.type}型</span>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%;background:${colors[item.type-1]}"></div>
        </div>
        <span class="bar-count">${item.count}次</span>
      `;
      container.appendChild(row);
    });
  },

  /* ─── 折线图 (Canvas) ─── */
  _renderLineChart(trend) {
    const canvas = document.getElementById('trend-canvas');
    if (!canvas || trend.length < 2) {
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const wrap = canvas.parentElement;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    const W = rect.width;
    canvas.width = W * dpr;
    canvas.height = 200 * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = '200px';

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const pad = { top: 20, right: 16, bottom: 30, left: 36 };
    const chartW = W - pad.left - pad.right;
    const chartH = 200 - pad.top - pad.bottom;

    // 背景
    ctx.clearRect(0, 0, W, 200);

    // Y 轴网格 (1–10)
    ctx.strokeStyle = 'rgba(148,163,184,0.2)';
    ctx.lineWidth = 1;
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';

    for (let p = 1; p <= 10; p++) {
      const y = pad.top + chartH - ((p - 1) / 9) * chartH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();
      ctx.fillText(p, pad.left - 6, y + 3);
    }

    // Y 轴标签
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('疼痛', 12, pad.top + chartH / 2 + 3);

    // 数据点
    const stepX = trend.length > 1 ? chartW / (trend.length - 1) : chartW;

    // 折线
    ctx.beginPath();
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    trend.forEach((point, i) => {
      const x = pad.left + i * stepX;
      const y = pad.top + chartH - ((point.avgPain - 1) / 9) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 填充区域 (渐变)
    const lastIdx = trend.length - 1;
    const lastX = pad.left + lastIdx * stepX;
    const lastY = pad.top + chartH - ((trend[lastIdx].avgPain - 1) / 9) * chartH;

    const gradient = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
    gradient.addColorStop(0, 'rgba(99,102,241,0.15)');
    gradient.addColorStop(1, 'rgba(99,102,241,0.01)');

    ctx.lineTo(lastX, pad.top + chartH);
    ctx.lineTo(pad.left, pad.top + chartH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // 重新绘制折线在上层
    ctx.beginPath();
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    trend.forEach((point, i) => {
      const x = pad.left + i * stepX;
      const y = pad.top + chartH - ((point.avgPain - 1) / 9) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 数据点
    trend.forEach((point, i) => {
      const x = pad.left + i * stepX;
      const y = pad.top + chartH - ((point.avgPain - 1) / 9) * chartH;

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // X 轴标签 (显示部分标签，避免拥挤)
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.font = '9px sans-serif';

    const maxLabels = Math.min(trend.length, Math.floor(W / 50));
    const labelStep = Math.max(1, Math.floor(trend.length / maxLabels));

    trend.forEach((point, i) => {
      if (i % labelStep !== 0 && i !== trend.length - 1) return;
      const x = pad.left + i * stepX;
      const label = point.date.slice(5); // "MM-DD"
      ctx.fillText(label, x, 200 - 6);
    });
  },

  /* ─── 热力日历 ─── */
  _renderHeatmap(heatmapData) {
    const container = document.getElementById('heatmap-container');

    if (heatmapData.length === 0) {
      container.innerHTML = '<div class="stats-empty"><p>暂无月度数据</p></div>';
      return;
    }

    heatmapData.forEach(({ year, month, days }) => {
      const monthDiv = document.createElement('div');
      monthDiv.className = 'heatmap-month';

      const title = document.createElement('div');
      title.className = 'heatmap-title';
      title.textContent = `${year}年${month}月`;
      monthDiv.appendChild(title);

      // 星期行
      const weekRow = document.createElement('div');
      weekRow.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:2px';
      ['日','一','二','三','四','五','六'].forEach(w => {
        const span = document.createElement('span');
        span.textContent = w;
        span.style.cssText = 'text-align:center;font-size:9px;color:var(--color-text-muted)';
        weekRow.appendChild(span);
      });
      monthDiv.appendChild(weekRow);

      // 网格
      const grid = document.createElement('div');
      grid.className = 'heatmap-grid';

      const cells = DateUtil.getMonthGrid(year, month);
      const maxCountForMonth = Math.max(...Object.values(days), 1);

      cells.forEach(cell => {
        const div = document.createElement('div');
        div.className = 'heatmap-day';

        if (!cell.isCurrentMonth) {
          div.classList.add('empty');
        } else {
          const count = days[cell.dateStr] || 0;
          const level = count === 0 ? 0 : Math.min(5, Math.ceil((count / maxCountForMonth) * 5));
          div.classList.add(`high-${level}`);
          if (count > 0) div.textContent = count;
        }

        grid.appendChild(div);
      });

      monthDiv.appendChild(grid);

      // 图例
      const legend = document.createElement('div');
      legend.className = 'heatmap-legend';
      legend.innerHTML = `
        <span>少</span>
        <span class="legend-swatch" style="background:var(--color-bg)"></span>
        <span class="legend-swatch" style="background:var(--color-primary-bg)"></span>
        <span class="legend-swatch" style="background:#99f6e4"></span>
        <span class="legend-swatch" style="background:#5eead4"></span>
        <span class="legend-swatch" style="background:#2dd4bf"></span>
        <span class="legend-swatch" style="background:#14b8a6"></span>
        <span>多</span>
      `;
      monthDiv.appendChild(legend);

      container.appendChild(monthDiv);
    });
  }
};
