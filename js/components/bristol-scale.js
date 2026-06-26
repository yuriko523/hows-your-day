/* ===== Bristol 便便分型选择器 ===== */

const BRISTOL_TYPES = [
  { type: 1, label: '坚果状', desc: '一颗颗硬球', color: '#5b8cac' },
  { type: 2, label: '干裂状', desc: '凹凸不平的香肠状', color: '#6ba3c7' },
  { type: 3, label: '香肠状', desc: '表面有裂痕', color: '#7cb8d4' },
  { type: 4, label: '香蕉状', desc: '光滑柔软（理想）', color: '#4db6ac' },
  { type: 5, label: '软块状', desc: '边缘清晰的软块', color: '#81c784' },
  { type: 6, label: '糊状', desc: '边缘不整齐的糊状', color: '#a5d6a7' },
  { type: 7, label: '水状', desc: '全是水无固体', color: '#c8e6c9' }
];

/** 每型对应的抽象 SVG */
function bristolSvg(type, color) {
  const svgs = {
    // 分离的硬球 — 三个独立小圆
    1: `<circle cx="14" cy="16" r="3.5" fill="${color}"/><circle cx="26" cy="18" r="3" fill="${color}"/><circle cx="20" cy="13" r="3" fill="${color}"/>`,
    // 凹凸不平的香肠 — 椭圆+波纹
    2: `<ellipse cx="24" cy="24" rx="14" ry="8" fill="${color}" opacity="0.7"/><path d="M14 20 Q18 16 22 20 Q26 24 30 20" stroke="${color}" stroke-width="1.5" fill="none"/>`,
    // 香肠状有裂痕 — 椭圆+中线
    3: `<ellipse cx="24" cy="24" rx="15" ry="7" fill="${color}" opacity="0.7"/><line x1="14" y1="24" x2="34" y2="24" stroke="#fff" stroke-width="1" opacity="0.4"/>`,
    // 香蕉状光滑 — 弧形
    4: `<path d="M16 28 Q16 14 28 14 Q36 14 36 20" stroke="${color}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    // 软块状 — 不规则椭圆
    5: `<path d="M16 20 Q18 14 26 15 Q32 16 34 22 Q35 28 28 30 Q20 31 16 27 Q14 24 16 20Z" fill="${color}" opacity="0.7"/>`,
    // 糊状 — 多个斑点
    6: `<circle cx="18" cy="22" r="6" fill="${color}" opacity="0.5"/><circle cx="28" cy="18" r="5" fill="${color}" opacity="0.5"/><circle cx="26" cy="28" r="4" fill="${color}" opacity="0.5"/>`,
    // 水状 — 波纹线
    7: `<path d="M10 24 Q15 18 20 24 Q25 30 30 24 Q35 18 40 24" stroke="${color}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>`
  };
  return svgs[type] || svgs[4];
}

const BristolScale = {
  /** 渲染选择器 */
  render(container, selectedType = 4, onChange) {
    container.innerHTML = `
      <div class="section-title">便便形态 (Bristol Scale) <span class="required">*</span></div>
      <div class="bristol-scroll" id="bristol-scroll"></div>
      <div class="bristol-current" id="bristol-current">
        当前选择：${BRISTOL_TYPES[selectedType - 1].label} — ${BRISTOL_TYPES[selectedType - 1].desc}
      </div>
    `;

    const scroll = container.querySelector('#bristol-scroll');

    BRISTOL_TYPES.forEach(item => {
      const card = document.createElement('div');
      card.className = `bristol-card${item.type === selectedType ? ' selected' : ''}`;
      card.dataset.value = item.type;

      card.innerHTML = `
        <div class="bristol-icon">
          <svg width="48" height="48" viewBox="0 0 48 48">
            ${bristolSvg(item.type, item.color)}
          </svg>
        </div>
        <div class="bristol-label">${item.type}型</div>
        <div class="bristol-desc">${item.label}</div>
      `;

      card.addEventListener('click', () => {
        scroll.querySelectorAll('.bristol-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedType = item.type;
        container.querySelector('#bristol-current').textContent =
          `当前选择：${item.label} — ${item.desc}`;
        if (onChange) onChange(item.type);
      });

      scroll.appendChild(card);
    });

    // 滚动到已选项
    requestAnimationFrame(() => {
      const selected = scroll.querySelector('.bristol-card.selected');
      if (selected) {
        selected.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  },

  /** 获取当前选中值 */
  getValue(container) {
    const selected = container.querySelector('.bristol-card.selected');
    return selected ? parseInt(selected.dataset.value) : 4;
  }
};
