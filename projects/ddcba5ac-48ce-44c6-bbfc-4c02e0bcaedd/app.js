document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'todo-list-v1';
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const list = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const count = document.getElementById('task-count');
  const status = document.getElementById('status');

  let tasks = loadTasks();

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter((item) => item && typeof item.id === 'string' && typeof item.text === 'string' && typeof item.done === 'boolean')
        : [];
    } catch (error) {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function announce(message) {
    status.textContent = '';
    window.requestAnimationFrame(() => {
      status.textContent = message;
    });
  }

  function render() {
    list.innerHTML = '';
    emptyState.style.display = tasks.length ? 'none' : 'block';
    count.textContent = `${tasks.length} 项`;

    tasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = `task-item${task.done ? ' is-complete' : ''}`;
      li.dataset.id = task.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-check';
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', `标记任务“${task.text}”完成`);

      const text = document.createElement('span');
      text.className = 'task-text';
      text.textContent = task.text;

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'icon-btn danger';
      deleteBtn.textContent = '删除';
      deleteBtn.setAttribute('aria-label', `删除任务“${task.text}”`);

      checkbox.addEventListener('change', () => toggleTask(task.id, checkbox.checked));
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      actions.append(deleteBtn);
      li.append(checkbox, text, actions);
      list.appendChild(li);
    });
  }

  function addTask(text) {
    const normalized = text.trim();
    if (!normalized) {
      announce('请输入任务内容。');
      return;
    }

    tasks = [{ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, text: normalized, done: false }, ...tasks];
    saveTasks();
    render();
    form.reset();
    input.focus();
    announce(`已添加任务：${normalized}`);
  }

  function toggleTask(id, done) {
    const task = tasks.find((item) => item.id === id);
    if (!task || task.done === done) return;
    task.done = done;
    saveTasks();
    render();
    announce(done ? `已完成任务：${task.text}` : `已取消完成：${task.text}`);
  }

  function deleteTask(id) {
    const index = tasks.findIndex((item) => item.id === id);
    if (index < 0) return;
    const [removed] = tasks.splice(index, 1);
    saveTasks();
    render();
    announce(`已删除任务：${removed.text}`);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    addTask(input.value);
  });

  render();
});