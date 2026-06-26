/* ===== 新建/编辑记录表单 ===== */

const FormView = {
  editId: null,   // null = 新建, string = 编辑

  async render(editId) {
    this.editId = editId || null;
    const main = document.getElementById('app-main');
    document.body.classList.add('form-open');

    // 加载已有记录（编辑模式）
    let record = null;
    if (this.editId) {
      record = await Store.getById(this.editId);
    }

    const title = this.editId ? '编辑记录' : '新建记录';
    const today = DateUtil.today();
    const now = DateUtil.nowTime();

    main.innerHTML = `
      <div class="form-page">
        <div class="form-header">
          <button class="back-btn" id="form-back" aria-label="返回">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <h2>${title}</h2>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="form-date">日期 <span class="required">*</span></label>
            <input type="date" class="form-input" id="form-date" value="${record ? record.date : today}">
          </div>
          <div class="form-group">
            <label for="form-time">时间 <span class="required">*</span></label>
            <input type="time" class="form-input" id="form-time" value="${record ? record.time : now}">
          </div>
        </div>

        <div id="form-bristol"></div>
        <div id="form-pain"></div>

        <div class="form-group">
          <label for="form-notes">备注</label>
          <textarea class="form-textarea" id="form-notes" placeholder="记录一些额外信息…">${record ? this._escapeHtml(record.notes) : ''}</textarea>
        </div>

        <button class="form-submit" id="form-submit">
          ${this.editId ? '保存修改' : '保存记录'}
        </button>
      </div>
    `;

    // 返回按钮
    document.getElementById('form-back').addEventListener('click', () => {
      document.body.classList.remove('form-open');
      if (this.editId) {
        Router.navigate(`/day/${record.date}`);
      } else {
        Router.navigate('/calendar');
      }
    });

    // 渲染 Bristol 选择器
    const bristolContainer = document.getElementById('form-bristol');
    BristolScale.render(bristolContainer, record ? record.bristolType : 4);

    // 渲染疼痛选择器
    const painContainer = document.getElementById('form-pain');
    PainScale.render(painContainer, record ? record.painLevel : 1);

    // 提交
    document.getElementById('form-submit').addEventListener('click', async () => {
      const date = document.getElementById('form-date').value;
      const time = document.getElementById('form-time').value;

      if (!date || !time) {
        Toast.show('请填写日期和时间');
        return;
      }

      const bristolContainer2 = document.getElementById('form-bristol');
      const painContainer2 = document.getElementById('form-pain');
      const bristolType = BristolScale.getValue(bristolContainer2);
      const painLevel = PainScale.getValue(painContainer2);
      const notes = document.getElementById('form-notes').value;

      const data = { date, time, bristolType, painLevel, notes };

      try {
        if (this.editId) {
          await Store.update(this.editId, data);
          Toast.show('已更新');
          document.body.classList.remove('form-open');
          Router.navigate(`/day/${date}`);
        } else {
          await Store.add(data);
          Toast.show('已保存');
          document.body.classList.remove('form-open');
          Router.navigate(`/day/${date}`);
        }
      } catch (err) {
        Toast.show('保存失败，请重试');
      }
    });

    main.classList.remove('view-enter');
    void main.offsetWidth;
    main.classList.add('view-enter');
  },

  /** 清理 (路由离开时调用) */
  destroy() {
    document.body.classList.remove('form-open');
  },

  _escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
};
