/* ===== 疼痛程度选择器 ===== */

const PAIN_LEVELS = [
  { level: 1, emoji: '😊', label: '无感', range: '1-2' },
  { level: 3, emoji: '😐', label: '轻度', range: '3-4' },
  { level: 5, emoji: '😟', label: '中度', range: '5-6' },
  { level: 7, emoji: '😣', label: '重度', range: '7-8' },
  { level: 9, emoji: '😫', label: '剧痛', range: '9-10' }
];

/** 疼痛等级对应颜色 */
function painColor(level) {
  const colors = [
    '#10b981', '#34d399', '#a3e635', '#eab308',
    '#f59e0b', '#f97316', '#ef4444', '#dc2626', '#b91c1c', '#991b1b'
  ];
  return colors[Math.min(level - 1, 9)];
}

/** 疼痛等级对应文字描述 */
function painLabel(level) {
  if (level <= 2) return '毫无压力，轻松愉快';
  if (level <= 4) return '略有感觉，不碍事';
  if (level <= 6) return '有点难受，但能忍';
  if (level <= 8) return '挺难受的，不想再来';
  return '痛苦不堪，受不了';
}

const PainScale = {
  /** 渲染选择器 */
  render(container, selectedLevel = 1, onChange) {
    container.innerHTML = `
      <div class="section-title">轻松-痛苦程度 <span class="required">*</span></div>
      <div class="pain-grid" id="pain-grid"></div>
      <div class="pain-current" id="pain-current">
        当前选择：${selectedLevel} 分 — ${painLabel(selectedLevel)}
      </div>
    `;

    const grid = container.querySelector('#pain-grid');

    // 以 5 组渲染 (每两个数字一组)
    PAIN_LEVELS.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'pain-btn';
      const color = painColor(item.level);
      btn.style.background = color;
      if (item.level <= selectedLevel && selectedLevel < item.level + 2) {
        btn.classList.add('selected');
      }
      btn.dataset.value = item.level;
      btn.dataset.end = item.level + 1;

      btn.innerHTML = `
        <span class="pain-emoji">${item.emoji}</span>
        <span>${item.range}</span>
      `;

      btn.addEventListener('click', () => {
        grid.querySelectorAll('.pain-btn').forEach(b => b.classList.remove('selected'));
        // 选中该组两个数字
        btn.classList.add('selected');

        const base = item.level;
        // 通过 onChange 让外部知道选中的是哪个具体值
        // 默认取组内中间值
        const val = base;
        selectedLevel = val;
        const color2 = painColor(val);
        container.querySelector('#pain-current').textContent =
          `当前选择：${val} 分 — ${painLabel(val)}`;
        if (onChange) onChange(val);
      });

      grid.appendChild(btn);
    });

    // 默认选中
    const defaultBtn = grid.querySelector(`[data-value="${Math.min(Math.max(selectedLevel, 1), 9)}"]`);
    if (defaultBtn) defaultBtn.classList.add('selected');
  },

  /** 获取当前选中值 */
  getValue(container) {
    const selected = container.querySelector('.pain-btn.selected');
    if (!selected) return 1;
    return parseInt(selected.dataset.value);
  }
};
