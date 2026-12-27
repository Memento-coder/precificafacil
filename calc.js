export const MAX = 1e6;
export function parseNum(v) {
  const s = String(v ?? '').trim();
  if (s === '') return NaN;
  return Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
}
const ok = (n, lo = 0, hi = MAX) => Number.isFinite(n) && n >= lo && n <= hi;
export function validate(i) {
  if (!i.items.every((x) => ok(x.cost))) return 'Confira o valor dos insumos: use apenas números positivos.';
  if (![i.extras, i.hours, i.rate].every((n) => ok(n))) return 'Confira gás/energia e trabalho: use apenas números positivos.';
  if (!Number.isInteger(i.units) || !ok(i.units, 1, 10000)) return 'Informe quantas unidades a receita rende (1 ou mais).';
  if (!ok(i.margin, 0, 90)) return 'A margem deve ficar entre 0% e 90%.';
  return null;
}
export function calc(i) {
  const batch = i.items.reduce((s, x) => s + x.cost, 0) + i.extras + i.hours * i.rate;
  const unit = batch / i.units;
  const price = unit / (1 - i.margin / 100);
  return { batch, unit, price, profit: price - unit };
}
