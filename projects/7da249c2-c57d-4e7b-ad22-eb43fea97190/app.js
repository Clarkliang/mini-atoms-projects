document.addEventListener('DOMContentLoaded', () => {
  const products = [
    { id: 'f1', name: '草莓鲜橙果茶', category: 'fruit', price: 18, desc: '清爽果香，酸甜平衡，适合冰饮。' },
    { id: 'f2', name: '葡萄柚青柠茶', category: 'fruit', price: 16, desc: '微苦回甘，清新解腻。' },
    { id: 'f3', name: '芒果百香双拼', category: 'fruit', price: 20, desc: '热带果味浓郁，果肉口感丰富。' },
    { id: 'm1', name: '黑糖珍珠奶茶', category: 'milk', price: 17, desc: '经典奶香，搭配Q弹珍珠。' },
    { id: 'm2', name: '抹茶红豆牛乳', category: 'milk', price: 19, desc: '茶香温润，甜度柔和。' },
    { id: 'm3', name: '海盐芝士乌龙', category: 'milk', price: 21, desc: '咸甜交织，层次感十足。' },
    { id: 'c1', name: '冰美式', category: 'coffee', price: 15, desc: '清醒提神，口感干净利落。' },
    { id: 'c2', name: '香草拿铁', category: 'coffee', price: 22, desc: '顺滑奶泡，带一点香草甜香。' },
    { id: 'c3', name: '焦糖玛奇朵', category: 'coffee', price: 24, desc: '焦糖风味浓郁，适合下午来一杯。' }
  ];

  const state = { category: 'all', query: '', cart: new Map() };

  const els = {
    grid: document.getElementById('productGrid'),
    emptyState: document.getElementById('emptyState'),
    cartList: document.getElementById('cartList'),
    cartEmpty: document.getElementById('cartEmpty'),
    selectedCount: document.getElementById('selectedCount'),
    totalPrice: document.getElementById('totalPrice'),
    cartHint: document.getElementById('cartHint'),
    searchInput: document.getElementById('searchInput'),
    chips: Array.from(document.querySelectorAll('.chip')),
    clearCartBtn: document.getElementById('clearCartBtn'),
    orderForm: document.getElementById('orderForm'),
    nameInput: document.getElementById('nameInput'),
    phoneInput: document.getElementById('phoneInput'),
    noteInput: document.getElementById('noteInput'),
    formMessage: document.getElementById('formMessage')
  };

  const currency = value => `￥${value}`;
  const getFiltered = () => products.filter(p => (state.category === 'all' || p.category === state.category) && `${p.name} ${p.desc}`.toLowerCase().includes(state.query));

  const renderProducts = () => {
    const list = getFiltered();
    els.grid.innerHTML = list.map(p => `
      <article class="product-card">
        <div class="product-top">
          <div>
            <h3>${p.name}</h3>
            <p class="product-desc">${p.desc}</p>
          </div>
          <span class="badge">${p.category === 'fruit' ? '果茶' : p.category === 'milk' ? '奶茶' : '咖啡'}</span>
        </div>
        <div class="product-meta">
          <strong>${currency(p.price)}</strong>
          <button class="add-btn" type="button" data-add="${p.id}">加入</button>
        </div>
      </article>
    `).join('');
    els.emptyState.classList.toggle('hidden', list.length !== 0);
  };

  const renderCart = () => {
    const items = Array.from(state.cart.values());
    const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    els.selectedCount.textContent = totalCount;
    els.totalPrice.textContent = totalPrice;
    els.cartHint.textContent = totalCount ? '可继续添加或修改数量后提交订单。' : '先选择一杯喜欢的饮品吧。';
    els.cartEmpty.classList.toggle('hidden', items.length !== 0);
    els.cartList.innerHTML = items.map(item => `
      <div class="cart-item">
        <div class="cart-item-meta">
          <div>
            <h3>${item.name}</h3>
            <p class="product-desc">${currency(item.price)} / 杯</p>
          </div>
          <strong>${currency(item.price * item.qty)}</strong>
        </div>
        <div class="cart-item-controls">
          <div class="qty-controls">
            <button type="button" data-dec="${item.id}" aria-label="减少 ${item.name} 数量">−</button>
            <span class="qty-value">${item.qty}</span>
            <button type="button" data-inc="${item.id}" aria-label="增加 ${item.name} 数量">+</button>
          </div>
          <button type="button" class="text-button" data-remove="${item.id}">移除</button>
        </div>
      </div>
    `).join('');
  };

  const syncCart = () => { renderProducts(); renderCart(); };
  const addToCart = id => {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const current = state.cart.get(id);
    state.cart.set(id, { ...product, qty: Math.min((current?.qty || 0) + 1, 99) });
    syncCart();
  };
  const changeQty = (id, delta) => {
    const item = state.cart.get(id);
    if (!item) return;
    const qty = item.qty + delta;
    if (qty <= 0) state.cart.delete(id); else state.cart.set(id, { ...item, qty: Math.min(qty, 99) });
    syncCart();
  };

  els.chips.forEach(chip => chip.addEventListener('click', () => {
    els.chips.forEach(c => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    state.category = chip.dataset.category;
    syncCart();
  }));

  els.searchInput.addEventListener('input', e => {
    state.query = e.target.value.trim().toLowerCase();
    renderProducts();
  });

  els.grid.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]');
    if (btn) addToCart(btn.dataset.add);
  });

  els.cartList.addEventListener('click', e => {
    const target = e.target.closest('[data-inc],[data-dec],[data-remove]');
    if (!target) return;
    if (target.dataset.inc) changeQty(target.dataset.inc, 1);
    if (target.dataset.dec) changeQty(target.dataset.dec, -1);
    if (target.dataset.remove) { state.cart.delete(target.dataset.remove); syncCart(); }
  });

  els.clearCartBtn.addEventListener('click', () => {
    state.cart.clear();
    syncCart();
    els.formMessage.textContent = '购物车已清空。';
  });

  els.orderForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = els.nameInput.value.trim();
    const phone = els.phoneInput.value.trim();
    if (!name) {
      els.formMessage.textContent = '请先填写收货人姓名。';
      els.nameInput.focus();
      return;
    }
    if (!/^1\d{10}$/.test(phone)) {
      els.formMessage.textContent = '请输入正确的 11 位手机号。';
      els.phoneInput.focus();
      return;
    }
    if (state.cart.size === 0) {
      els.formMessage.textContent = '请先选择至少一杯饮品。';
      return;
    }
    const items = Array.from(state.cart.values()).map(i => `${i.name} x${i.qty}`).join('，');
    els.formMessage.textContent = `订单已提交：${items}。`;
    state.cart.clear();
    els.orderForm.reset();
    syncCart();
  });

  syncCart();
});