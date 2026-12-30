export const MAX = 1e6;
export const UNITS = { kg: ['m', 1000], g: ['m', 1], L: ['v', 1000], ml: ['v', 1], un: ['u', 1] };
export const fam = (u) => (UNITS[u] ? UNITS[u][0] : null);
export const useOptions = (b) => Object.keys(UNITS).filter((u) => fam(u) === fam(b)).reverse();
export function parseNum(v) {
  const s = String(v ?? '').trim();
  if (s === '') return NaN;
  return Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
}
const ok = (n, lo = 0, hi = MAX) => Number.isFinite(n) && n >= lo && n <= hi;
export function rowCost(it) {
  if (!UNITS[it.bu] || fam(it.bu) !== fam(it.uu)) return NaN;
  if (!ok(it.paid) || !ok(it.bought) || it.bought <= 0 || !ok(it.used)) return NaN;
  return (it.paid * (it.used * UNITS[it.uu][1])) / (it.bought * UNITS[it.bu][1]);
}
const f4 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 4 });
export function unitPrices(it) {
  const base = it.paid / (it.bought * UNITS[it.bu][1]);
  const k = fam(it.bu);
  if (k === 'm') return [f4.format(base * 1000) + '/kg', f4.format(base) + '/g'];
  if (k === 'v') return [f4.format(base * 1000) + '/L', f4.format(base) + '/ml'];
  return [f4.format(base) + '/un'];
}
export function validate(i) {
  if (!i.items.every((x) => ok(x.cost))) return 'Confira o valor dos insumos: use apenas números positivos.';
  if (![i.extras, i.hours, i.rate].every((n) => ok(n))) return 'Confira gás, energia e trabalho: use apenas números positivos.';
  if (!Number.isInteger(i.units) || !ok(i.units, 1, 10000)) return 'Informe quantas unidades a receita rende (1 ou mais).';
  if (!ok(i.margin, 0, 90)) return 'A margem deve ficar entre 0% e 90%.';
  return null;
}
export function calc(i) {
  const mats = i.items.reduce((s, x) => s + x.cost, 0) + i.extras;
  const labor = i.hours * i.rate;
  const batch = mats + labor;
  const unit = batch / i.units;
  const price = unit / (1 - i.margin / 100);
  const lu = labor / i.units;
  return { batch, unit, price, profit: price - unit, mat: mats / i.units, labor: lu, pocket: lu + price - unit, markup: unit > 0 ? price / unit - 1 : 0 };
}
