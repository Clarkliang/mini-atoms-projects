(() => {
  const state = {
    trips: [],
    currentIndex: -1
  };

  const form = document.getElementById('trip-form');
  const list = document.getElementById('trip-list');
  const detail = document.getElementById('trip-detail');
  const tripCount = document.getElementById('trip-count');
  const budgetTotal = document.getElementById('budget-total');
  const statDays = document.getElementById('stat-days');
  const statStyle = document.getElementById('stat-style');
  const statAverage = document.getElementById('stat-average');
  const tripIndex = document.getElementById('trip-index');
  const prevTrip = document.getElementById('prev-trip');
  const nextTrip = document.getElementById('next-trip');
  const resetDemo = document.getElementById('reset-demo');

  const fields = ['destination', 'startDate', 'days', 'budget', 'notes'];
  const inputs = Object.fromEntries(fields.map((key) => [key, document.getElementById(key === 'startDate' ? 'start-date' : key)]));
  inputs.style = document.getElementById('style');

  function setError(name, message) {
    const el = document.querySelector(`[data-error-for="${name}"]`);
    if (el) el.textContent = message || '';
  }

  function clearErrors() { fields.forEach((name) => setError(name, '')); }

  function parseForm() {
    const destination = inputs.destination.value.trim();
    const startDate = inputs.startDate.value;
    const days = Number(inputs.days.value);
    const budget = Number(inputs.budget.value);
    const style = inputs.style.value;
    const notes = inputs.notes.value.trim();
    const errors = {};

    if (!destination) errors.destination = '请输入目的地。';
    if (!startDate) errors.startDate = '请选择出发日期。';
    if (!Number.isInteger(days) || days < 1 || days > 30) errors.days = '天数需在 1 到 30 之间。';
    if (!Number.isFinite(budget) || budget < 0) errors.budget = '预算不能小于 0。';
    if (!notes && budget === 0) errors.notes = '建议补充备注，方便规划。';

    return { errors, trip: { destination, startDate, days, budget, style, notes } };
  }

  function updateStats() {
    const totalTrips = state.trips.length;
    const totalBudget = state.trips.reduce((sum, item) => sum + item.budget, 0);
    const totalDays = state.trips.reduce((sum, item) => sum + item.days, 0);
    const styleCount = state.trips.reduce((map, item) => (map[item.style] = (map[item.style] || 0) + 1, map), {});
    const topStyle = Object.entries(styleCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
    const average = totalTrips ? Math.round(totalBudget / totalTrips) : 0;

    tripCount.textContent = `${totalTrips} 个行程`;
    budgetTotal.textContent = `总预算 ¥${totalBudget.toLocaleString('zh-CN')}`;
    statDays.textContent = String(totalDays);
    statStyle.textContent = topStyle;
    statAverage.textContent = `¥${average.toLocaleString('zh-CN')}`;
    tripIndex.textContent = totalTrips ? `${state.currentIndex + 1} / ${totalTrips}` : '0 / 0';
  }

  function renderDetail() {
    const trip = state.trips[state.currentIndex];
    if (!trip) {
      detail.classList.add('empty-state');
      detail.innerHTML = '还没有行程，先添加一个吧。';
      return;
    }
    detail.classList.remove('empty-state');
    const dailyPlan = Array.from({ length: trip.days }, (_, i) => `<li>第 ${i + 1} 天：${i % 2 === 0 ? '景点打卡' : '美食探索'} · 预算约 ¥${Math.max(100, Math.round(trip.budget / trip.days))}</li>`).join('');
    detail.innerHTML = `
      <div class="detail-title">
        <h4>${trip.destination}</h4>
        <span class="chip accent">${trip.style}</span>
      </div>
      <div class="detail-meta">${trip.startDate} · ${trip.days} 天 · 预算 ¥${trip.budget.toLocaleString('zh-CN')}</div>
      <div class="detail-notes">${trip.notes || '暂无备注'}</div>
      <ol>${dailyPlan}</ol>
    `;
  }

  function renderList() {
    if (!state.trips.length) {
      list.innerHTML = '<div class="trip-detail empty-state">列表为空，添加第一个行程开始规划。</div>';
      updateStats();
      renderDetail();
      return;
    }
    list.innerHTML = state.trips.map((trip, index) => `
      <article class="trip-item ${index === state.currentIndex ? 'active' : ''}" data-index="${index}">
        <div>
          <h4>${trip.destination}</h4>
          <p>${trip.startDate} · ${trip.days} 天 · ${trip.style} · ¥${trip.budget.toLocaleString('zh-CN')}</p>
        </div>
        <div class="item-actions">
          <button type="button" class="icon-btn" data-action="select" aria-label="查看 ${trip.destination}">👁</button>
          <button type="button" class="icon-btn danger" data-action="delete" aria-label="删除 ${trip.destination}">✕</button>
        </div>
      </article>
    `).join('');
    updateStats();
    renderDetail();
  }

  function selectTrip(index) {
    if (index < 0 || index >= state.trips.length) return;
    state.currentIndex = index;
    renderList();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();
    const { errors, trip } = parseForm();
    const errorKeys = Object.keys(errors);
    if (errorKeys.length) {
      errorKeys.forEach((key) => setError(key, errors[key]));
      const first = document.querySelector(`[data-error-for="${errorKeys[0]}"]`);
      first?.previousElementSibling?.querySelector('input, textarea, select')?.focus();
      return;
    }
    state.trips.unshift(trip);
    state.currentIndex = 0;
    form.reset();
    inputs.days.value = 5;
    renderList();
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    const item = event.target.closest('.trip-item');
    if (!button || !item) return;
    const index = Number(item.dataset.index);
    if (button.dataset.action === 'select') selectTrip(index);
    if (button.dataset.action === 'delete') {
      state.trips.splice(index, 1);
      if (!state.trips.length) state.currentIndex = -1;
      else if (state.currentIndex >= state.trips.length) state.currentIndex = state.trips.length - 1;
      else if (index <= state.currentIndex) state.currentIndex = Math.max(0, state.currentIndex - 1);
      renderList();
    }
  });

  prevTrip.addEventListener('click', () => selectTrip((state.currentIndex - 1 + state.trips.length) % state.trips.length));
  nextTrip.addEventListener('click', () => selectTrip((state.currentIndex + 1) % state.trips.length));
  resetDemo.addEventListener('click', () => {
    form.reset();
    inputs.days.value = 5;
    clearErrors();
  });

  const today = new Date();
  today.setDate(today.getDate() + 1);
  inputs.startDate.valueAsDate = today;
  renderList();
})();