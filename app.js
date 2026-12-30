import { UNITS, useOptions, rowCost, unitPrices, calc, parseNum, validate } from './calc.js';
const $ = (s) => document.querySelector(s);
const KEY = 'pf:v2';
const ing = $('#ing');
const F = ['extras', 'hours', 'rate', 'units', 'margin'];
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const clip = (v, n) => String(v ?? '').slice(0, n);
const num = (v) => (v.trim() === '' ? 0 : parseNum(v));
const mk = (t, a = {}, ...k) => { const e = document.createElement(t); Object.assign(e, a); e.append(...k); return e; };
function setOpts(s, opts, v) { s.replaceChildren(...opts.map((o) => mk('option', { value: o, textContent: o }))); if (opts.includes(v)) s.value = v; }
const inp = (ph, v, n = 20) => mk('input', { inputMode: 'decimal', maxLength: n, placeholder: ph, value: clip(v, n) });

function row(a = []) {
  const f = { name: mk('input', { placeholder: 'Insumo (ex.: farinha)', maxLength: 60, value: clip(a[0], 60), ariaLabel: 'Nome do insumo' }),
    bq: inp('Ex.: 5', a[1]), bu: mk('select'), paid: inp('Ex.: 25,00', a[3]), uq: inp('Ex.: 500', a[4]), uu: mk('select'), info: mk('p', { className: 'hint' }) };
  setOpts(f.bu, Object.keys(UNITS), a[2]); setOpts(f.uu, useOptions(f.bu.value), a[5]);
  f.bu.onchange = () => { setOpts(f.uu, useOptions(f.bu.value), f.uu.value); render(); };
  const d = mk('div', { className: 'item' }, f.name,
    mk('div', { className: 'pair' }, mk('label', {}, 'Comprei', f.bq), mk('label', {}, 'Unidade', f.bu)),
    mk('label', {}, 'Paguei (R$)', f.paid),
    mk('div', { className: 'pair' }, mk('label', {}, 'Usei na receita', f.uq), mk('label', {}, 'Unidade', f.uu)),
    f.info, mk('button', { type: 'button', className: 'ghost', textContent: 'Remover insumo', onclick: () => { d.remove(); render(); } }));
  d.f = f; ing.append(d);
}
function render() {
  const items = []; let bad = '';
  for (const d of ing.children) {
    const f = d.f;
    const it = { paid: parseNum(f.paid.value), bought: parseNum(f.bq.value), bu: f.bu.value, used: parseNum(f.uq.value), uu: f.uu.value };
    const c = rowCost(it);
    f.info.textContent = Number.isNaN(c) ? '' : `Custa ${unitPrices(it).join(' ou ')}. Nesta receita: ${brl.format(c)}`;
    if (!f.name.value.trim() && !f.bq.value.trim() && !f.paid.value.trim() && !f.uq.value.trim()) continue;
    if (Number.isNaN(c)) { bad = 'Confira os insumos: informe quanto comprou, quanto pagou e quanto usou, com números positivos.'; continue; }
    items.push({ cost: c });
  }
  const i = { items, extras: num($('#extras').value), hours: num($('#hours').value), rate: num($('#rate').value), units: parseNum($('#units').value), margin: parseNum($('#margin').value) };
  const empty = $('#units').value.trim() === '' || $('#margin').value.trim() === '';
  const e = bad || (empty ? 'Preencha as unidades e a margem para ver o preço.' : !items.length ? 'Adicione ao menos um insumo.' : validate(i));
  $('#err').textContent = e || ''; $('#out').hidden = !!e;
  if (e) return;
  const r = calc(i);
  const n = i.units;
  $('#n').textContent = n; $('#price').textContent = brl.format(r.price);
  for (const k of ['mat', 'labor', 'profit', 'pocket']) { $('#u_' + k).textContent = brl.format(r[k]); $('#t_' + k).textContent = brl.format(r[k] * n); }
  $('#t_rev').textContent = brl.format(r.price * n);
  $('#hint').textContent = `Uma margem de ${i.margin}% sobre o preço equivale a ${Math.round(r.markup * 100)}% sobre o custo. "Fica com você" soma o pagamento do seu trabalho e o lucro do negócio.`;
}
const snap = () => ({ name: clip($('#name').value, 60), items: [...ing.children].map(({ f }) => [f.name.value, f.bq.value, f.bu.value, f.paid.value, f.uq.value, f.uu.value]), ...Object.fromEntries(F.map((k) => [k, clip($('#' + k).value, 20)])) });
function load(s) {
  $('#name').value = clip(s.name, 60); ing.replaceChildren();
  (Array.isArray(s.items) ? s.items.filter(Array.isArray).slice(0, 40) : []).forEach((a) => row(a.slice(0, 6)));
  F.forEach((k) => { $('#' + k).value = clip(s[k], 20); }); render();
}
function store() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => x && typeof x === 'object').slice(0, 50) : []; } catch { return []; } }
function put(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { $('#err').textContent = 'Não foi possível salvar neste aparelho.'; } }
function list() {
  const ul = $('#saved'); ul.replaceChildren(); const a = store();
  if (!a.length) { ul.append(mk('li', { textContent: 'Nenhum produto salvo ainda. Preencha os campos e toque em Salvar produto.' })); return; }
  a.forEach((s, k) => ul.append(mk('li', {},
    mk('button', { type: 'button', textContent: clip(s.name, 60) || 'Produto sem nome', onclick: () => load(s) }),
    mk('button', { type: 'button', className: 'ghost', textContent: 'Excluir', onclick: () => { a.splice(k, 1); put(a); list(); } }))));
}
$('#add').onclick = () => { if (ing.children.length < 40) row(); };
$('#save').onclick = () => { const a = store(); if (a.length >= 50) { $('#err').textContent = 'Limite de 50 produtos salvos.'; return; } a.push(snap()); put(a); list(); };
$('#wipe').onclick = () => { if (window.confirm('Apagar todos os produtos salvos?')) { try { localStorage.removeItem(KEY); } catch {} list(); } };
document.addEventListener('input', render);
row(); render(); list();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
