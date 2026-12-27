document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('taskForm');
  const input = document.getElementById('taskInput');
  const list = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const emptyText = document.getElementById('emptyText');
  const totalCount = document.getElementById('totalCount');
  const doneCount = document.getElementById('doneCount');
  const leftCount = document.getElementById('leftCount');
  const progressPercent = document.getElementById('progressPercent');
  const progressFill = document.querySelector('.progress-fill');
  const formHint = document.getElementById('formHint');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));

  const tasks = [
    { id: crypto.randomUUID(), text: '查看今日日程', done: false, createdAt: Date.now() - 3600000 },
    { id: crypto.randomUUID(), text: '完成最重要的一件事', done: true, createdAt: Date.now() - 1800000 }
  ];
  let currentFilter = 'all';

  const setHint = (msg, isError = false) => {
    formHint.textContent = msg;
    formHint.style.color = isError ? 'var(--danger)' : 'var(--muted)';
  };

  const filteredTasks = () => tasks.filter((task) => currentFilter === 'all' ? true : currentFilter === 'active' ? !task.done : task.done);

  const renderStats = () => {
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const left = total - done;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    totalCount.textContent = total;
    doneCount.textContent = done;
    leftCount.textContent = left;
    progressPercent.textContent = `${percent}%`;
    progressFill.style.width = `${percent}%`;
  };

  const render = () => {
    const visible = filteredTasks();
    list.innerHTML = '';
    emptyState.hidden = visible.length > 0;
    emptyText.textContent = tasks.length === 0 ? '还没有任务，先添加一个今天的目标吧。' : '当前筛选下没有任务，试试切换状态。';

    visible.forEach((task) => {
      const li = document.createElement('li');
      li.className = `task-item${task.done ? ' done' : ''}`;
      li.dataset.id = task.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-check';
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', `标记任务“${task.text}”完成`);

      const main = document.createElement('div');
      main.className = 'task-main';

      const text = document.createElement('span');
      text.className = 'task-text';
      text.textContent = task.text;

      const meta = document.createElement('div');
      meta.className = 'task-meta';
      meta.textContent = task.done ? '状态：已完成' : '状态：进行中';

      main.append(text, meta);

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'icon-btn edit';
      editBtn.innerHTML = '✎';
      editBtn.setAttribute('aria-label', `编辑任务“${task.text}”`);

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'icon-btn delete';
      deleteBtn.innerHTML = '🗑';
      deleteBtn.setAttribute('aria-label', `删除任务“${task.text}”`);

      actions.append(editBtn, deleteBtn);
      li.append(checkbox, main, actions);
      list.appendChild(li);
    });

    renderStats();
  };

  const updateFilterUI = () => {
    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === currentFilter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (value.length < 1) return setHint('请输入 1 到 60 个字符的任务。', true);
    if (value.length > 60) return setHint('任务不能超过 60 个字符。', true);
    tasks.unshift({ id: crypto.randomUUID(), text: value, done: false, createdAt: Date.now() });
    input.value = '';
    setHint('任务已添加。');
    render();
  });

  input.addEventListener('input', () => {
    setHint('支持 1 到 60 个字符。');
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      updateFilterUI();
      render();
    });
  });

  list.addEventListener('click', (e) => {
    const row = e.target.closest('.task-item');
    if (!row) return;
    const task = tasks.find(t => t.id === row.dataset.id);
    if (!task) return;

    if (e.target.closest('.delete')) {
      const index = tasks.findIndex(t => t.id === task.id);
      tasks.splice(index, 1);
      setHint('任务已删除。');
      render();
      return;
    }

    if (e.target.closest('.edit')) {
      const next = window.prompt('编辑任务内容', task.text);
      if (next === null) return;
      const trimmed = next.trim();
      if (!trimmed) return setHint('任务内容不能为空。', true);
      if (trimmed.length > 60) return setHint('任务不能超过 60 个字符。', true);
      task.text = trimmed;
      setHint('任务已更新。');
      render();
    }
  });

  list.addEventListener('change', (e) => {
    const checkbox = e.target.closest('.task-check');
    if (!checkbox) return;
    const row = e.target.closest('.task-item');
    const task = tasks.find(t => t.id === row.dataset.id);
    if (!task) return;
    task.done = checkbox.checked;
    setHint(task.done ? '任务已完成。' : '任务已恢复为进行中。');
    render();
  });

  render();
  updateFilterUI();
});