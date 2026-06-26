/* ===== Modal 确认弹窗 ===== */

const Modal = {
  /**
   * 显示确认弹窗
   * @param {string} title - 标题
   * @param {string} message - 内容
   * @param {object} opts - { confirmText, cancelText, confirmClass }
   * @returns {Promise<boolean>} - true = 确认, false = 取消
   */
  confirm(title, message, opts = {}) {
    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';

      const card = document.createElement('div');
      card.className = 'modal-card';

      const h3 = document.createElement('h3');
      h3.textContent = title;

      const p = document.createElement('p');
      p.textContent = message;

      const actions = document.createElement('div');
      actions.className = 'modal-actions';

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'modal-btn secondary';
      cancelBtn.textContent = opts.cancelText || '取消';

      const confirmBtn = document.createElement('button');
      confirmBtn.className = `modal-btn ${opts.confirmClass || 'primary'}`;
      confirmBtn.textContent = opts.confirmText || '确定';

      actions.appendChild(cancelBtn);
      actions.appendChild(confirmBtn);
      card.appendChild(h3);
      card.appendChild(p);
      card.appendChild(actions);
      overlay.appendChild(card);
      document.body.appendChild(overlay);

      const cleanup = (result) => {
        document.body.removeChild(overlay);
        resolve(result);
      };

      cancelBtn.addEventListener('click', () => cleanup(false));
      confirmBtn.addEventListener('click', () => cleanup(true));
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) cleanup(false);
      });
    });
  }
};
