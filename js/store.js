/* ===== 存储层 — Cache API 主力 + localStorage 后备 ===== */

const Store = {
  CACHE_NAME: 'pooplog-data',
  LS_KEY: 'pooplog-records',

  /* ===== 内部读写 ===== */

  async _save(records) {
    const raw = JSON.stringify(records);
    // ① Cache API
    try {
      const cache = await caches.open(this.CACHE_NAME);
      await cache.put('records', new Response(raw, {
        headers: { 'Content-Type': 'application/json' }
      }));
      return;
    } catch (_) { /* fall through */ }
    // ② localStorage
    try {
      localStorage.setItem(this.LS_KEY, raw);
    } catch (_) {}
  },

  async _load() {
    // ① Cache API
    try {
      const cache = await caches.open(this.CACHE_NAME);
      const resp = await cache.match('records');
      if (resp) return JSON.parse(await resp.text());
    } catch (_) { /* fall through */ }
    // ② localStorage
    try {
      const raw = localStorage.getItem(this.LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [];
  },

  /* ===== 公开 CRUD ===== */

  /** 生成唯一 ID */
  _genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },

  /** 新增记录 */
  async add(data) {
    const records = await this._load();
    const record = {
      id: this._genId(),
      date: data.date,
      time: data.time,
      bristolType: data.bristolType,
      painLevel: data.painLevel,
      notes: data.notes || '',
      createdAt: new Date().toISOString()
    };
    records.push(record);
    await this._save(records);
    return record;
  },

  /** 获取某月所有记录 */
  async getByMonth(year, month) {
    const records = await this._load();
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    return records.filter(r => r.date.startsWith(prefix));
  },

  /** 获取某月有记录的日期列表 (去重) */
  async getDatesWithRecords(year, month) {
    const records = await this.getByMonth(year, month);
    return [...new Set(records.map(r => r.date))];
  },

  /** 获取指定日期的记录 (按时间排序) */
  async getByDate(dateStr) {
    const records = await this._load();
    return records
      .filter(r => r.date === dateStr)
      .sort((a, b) => a.time.localeCompare(b.time));
  },

  /** 按 ID 获取记录 */
  async getById(id) {
    const records = await this._load();
    return records.find(r => r.id === id) || null;
  },

  /** 更新记录 */
  async update(id, data) {
    const records = await this._load();
    const idx = records.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('记录不存在');
    records[idx] = { ...records[idx], ...data, id }; // 保持 id 不变
    await this._save(records);
    return records[idx];
  },

  /** 删除记录 */
  async remove(id) {
    const records = await this._load();
    const filtered = records.filter(r => r.id !== id);
    if (filtered.length === records.length) throw new Error('记录不存在');
    await this._save(filtered);
  },

  /** 获取全部记录 (用于导出) */
  async getAll() {
    return await this._load();
  },

  /** 批量导入 (覆盖式) */
  async import(records) {
    if (!Array.isArray(records)) throw new Error('数据格式错误');
    await this._save(records);
  },

  /** 清空所有数据 */
  async clear() {
    await this._save([]);
    try { localStorage.removeItem(this.LS_KEY); } catch (_) {}
  }
};
