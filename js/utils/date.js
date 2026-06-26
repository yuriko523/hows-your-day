/* ===== 日期工具 ===== */

const DateUtil = {
  /** 今日 YYYY-MM-DD */
  today() {
    return this.toDateStr(new Date());
  },

  /** 当前时间 HH:mm */
  nowTime() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  },

  /** Date → "YYYY-MM-DD" */
  toDateStr(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  /** "YYYY-MM-DD" → { year, month, day } */
  parseDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return { year: y, month: m, day: d };
  },

  /** 月份中文标签 */
  monthLabel(year, month) {
    return `${year}年${month}月`;
  },

  /** 星期中文名 */
  weekdayLabel(dayIndex) {
    return ['日', '一', '二', '三', '四', '五', '六'][dayIndex];
  },

  /** 生成月历网格数据 (6行×7列，包含上月/下月补齐) */
  getMonthGrid(year, month) {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay(); // 0=Sun

    // 上月补齐
    const prevMonthLastDay = new Date(year, month - 1, 0).getDate();
    const cells = [];

    for (let i = startWeekday - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const m = month === 1 ? 12 : month - 1;
      const y = month === 1 ? year - 1 : year;
      cells.push({
        day,
        dateStr: `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        isCurrentMonth: false,
        isToday: false
      });
    }

    // 当月
    const today = this.today();
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        dateStr,
        isCurrentMonth: true,
        isToday: dateStr === today
      });
    }

    // 下月补齐 (填满 6×7=42)
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const m = month === 12 ? 1 : month + 1;
      const y = month === 12 ? year + 1 : year;
      cells.push({
        day: d,
        dateStr: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        isCurrentMonth: false,
        isToday: false
      });
    }

    return cells;
  },

  /** 获取月份第一天是星期几 (0=Sun) */
  getMonthStartWeekday(year, month) {
    return new Date(year, month - 1, 1).getDay();
  }
};
