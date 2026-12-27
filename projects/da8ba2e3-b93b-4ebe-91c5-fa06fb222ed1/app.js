document.addEventListener('DOMContentLoaded', () => {
  const toolbox = document.getElementById('toolbox');
  const shuffleBtn = document.getElementById('shuffleBtn');
  if (!toolbox || !shuffleBtn) return;

  const tools = [
    '任意门：瞬间到达想去的地方',
    '时光机：穿越过去与未来',
    '记忆面包：帮助临时记忆知识',
    '竹蜻蜓：轻松飞上天空',
    '缩小灯：把物体变得更小'
  ];

  let index = 0;

  function renderTool() {
    toolbox.innerHTML = '';
    const item = document.createElement('div');
    item.className = 'tool-pill';
    item.setAttribute('role', 'status');

    const dot = document.createElement('span');
    dot.className = 'tool-dot';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = tools[index];

    item.append(dot, text);
    toolbox.appendChild(item);
  }

  shuffleBtn.addEventListener('click', () => {
    index = (index + 1) % tools.length;
    renderTool();
  });

  renderTool();
});