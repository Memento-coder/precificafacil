import { calc, parseNum, validate } from './calc.js';
const $ = (s) => document.querySelector(s);
const KEY = 'pf:v1';
const ing = $('#ing');
const F = ['extras', 'hours', 'rate', 'units', 'margin'];
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const clip = (v, n) => String(v ?? '').slice(0, n);

function row(name = '', cost = '') {
  const d = document.createElement('div'); d.className = 'row';
  const n = document.createElement('input'); n.placeholder = 'Insumo (ex.: farinha)'; n.maxLength = 60; n.value = name; n.setAttribute('aria-label', 'Nome do insumo');
  const c = document.createElement('input'); c.placeholder = 'R$ gasto'; c.inputMode = 'decimal'; c.maxLength = 20; c.value = cost; c.setAttribute('aria-label', 'Custo do insumo');
  const x = document.createElement('button'); x.type = 'button'; x.className = 'ghost'; x.textContent = 'Remover'; x.onclick = () => { d.remove(); render(); };
  d.append(n, c, x); ing.append(d);
}
function read() {
  return {
    items: [...ing.children].map((r) => ({ cost: r.children[1].value.trim() === '' ? 0 : parseNum(r.children[1].value) })),
    extras: $('#extras').value.trim() === '' ? 0 : parseNum($('#extras').value),
    hours: $('#hours').value.trim() === '' ? 0 : parseNum($('#hours').value),
    rate: $('#rate').value.trim() === '' ? 0 : parseNum($('#rate').value),
    units: parseNum($('#units').value), margin: parseNum($('#margin').value),
  };
}
function render() {
  const i = read(); const e = validate(i);
  const empty = $('#units').value === '' || $('#margin').value === '';
  $('#err').textContent = empty ? 'Preencha as unidades e a margem para ver o preço.' : e || '';
  $('#out').hidden = empty || !!e;
  if (empty || e) return;
  const r = calc(i);
  $('#price').textContent = brl.format(r.price); $('#unit').textContent = brl.format(r.unit);
  $('#profit').textContent = brl.format(r.profit); $('#batch').textContent = brl.format(r.batch);
}
const snap = () => ({ name: clip($('#name').value, 60), items: [...ing.children].map((r) => [clip(r.children[0].value, 60), clip(r.children[1].value, 20)]), ...Object.fromEntries(F.map((k) => [k, clip($('#' + k).value, 20)])) });
function load(s) {
  $('#name').value = clip(s.name, 60); ing.replaceChildren();
  (Array.isArray(s.items) ? s.items.filter(Array.isArray).slice(0, 40) : []).forEach((a) => row(clip(a[0], 60), clip(a[1], 20)));
  F.forEach((k) => { $('#' + k).value = clip(s[k], 20); }); render();
}
function store() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => x && typeof x === 'object').slice(0, 50) : []; } catch { return []; } }
function put(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { $('#err').textContent = 'Não foi possível salvar neste aparelho.'; } }
function list() {
  const ul = $('#saved'); ul.replaceChildren();
  const a = store();
  if (!a.length) { const li = document.createElement('li'); li.textContent = 'Nenhum produto salvo ainda. Preencha os campos e toque em Salvar produto.'; ul.append(li); return; }
  a.forEach((s, k) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.textContent = clip(s.name, 60) || 'Produto sem nome'; b.onclick = () => load(s);
    const d = document.createElement('button'); d.type = 'button'; d.className = 'ghost'; d.textContent = 'Excluir'; d.onclick = () => { a.splice(k, 1); put(a); list(); };
    li.append(b, d); ul.append(li);
  });
}
$('#add').onclick = () => { if (ing.children.length < 40) row(); };
$('#save').onclick = () => { const a = store(); if (a.length >= 50) { $('#err').textContent = 'Limite de 50 produtos salvos.'; return; } a.push(snap()); put(a); list(); };
$('#wipe').onclick = () => { if (window.confirm('Apagar todos os produtos salvos?')) { try { localStorage.removeItem(KEY); } catch {} list(); } };
document.addEventListener('input', render);
row(); row(); render(); list();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
