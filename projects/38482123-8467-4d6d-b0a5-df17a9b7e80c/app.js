const el = id => document.getElementById(id);
const price = [28,22,30];
const qty = [0, 0, 0];

function draw() {
  let cups = 0, subtotal = 0;
  qty.forEach((count, i) => {
    const suffix = i === 0 ? '' : '-' + i;
    cups += count;
    subtotal += count * price[i];
    el('qty' + i).textContent = count;
    el('less' + suffix).disabled = count === 0;
    el('more' + suffix).disabled = count === 99;
    el('line' + i).hidden = count === 0;
    el('n' + i).textContent = count;
    el('sub' + i).textContent = '¥' + count * price[i];
  });
  const pack = el('pack').checked;
  const fee = pack && cups > 0 ? 2 : 0;
  el('detail').textContent = '饮品 ¥' + subtotal + '  ·  包装费 ¥' + fee;
  el('service').textContent = (pack ? '外带' : '堂食') + ' · 共 ' + cups + ' 杯';
  el('fee').textContent = '¥' + fee;
  el('cups').textContent = '共 ' + cups + ' 杯';
  el('total').textContent = '合计 ¥' + (subtotal + fee);
  el('amount').textContent = '¥' + (subtotal + fee);
  el('checkout').disabled = cups === 0;
}

qty.forEach((_, i) => {
  const suffix = i === 0 ? '' : '-' + i;
  el('less' + suffix).onclick = () => { if (qty[i] > 0) qty[i]--; draw(); };
  el('more' + suffix).onclick = () => { if (qty[i] < 99) qty[i]++; draw(); };
});
el('pack').onchange = el('here').onchange = draw;
el('checkout').onclick = () => {
  el('heading').textContent = '确认订单';
  el('review').hidden = false;
  el('complete').hidden = true;
  el('order').showModal();
};
el('back').onclick = () => el('order').close();
el('confirm').onclick = () => {
  el('heading').textContent = '订单已确认';
  el('review').hidden = true;
  el('complete').hidden = false;
  qty.fill(0);
  draw();
  el('again').focus();
};
el('again').onclick = () => el('order').close();
draw();