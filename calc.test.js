import test from 'node:test';
import assert from 'node:assert/strict';
import { calc, validate, parseNum, rowCost, useOptions } from './calc.js';
const base = { items: [{ cost: 28 }], extras: 6, hours: 2, rate: 15, units: 6, margin: 30 };
test('margem sobre o preço', () => {
  const r = calc(base);
  assert.equal(r.batch, 64);
  assert.ok(Math.abs(r.price - 64 / 6 / 0.7) < 1e-9);
  assert.ok(Math.abs(r.profit / r.price - 0.3) < 1e-9);
});
test('o que fica com você = trabalho + lucro', () => {
  const r = calc(base);
  assert.ok(Math.abs(r.pocket - (30 / 6 + r.profit)) < 1e-9);
  assert.ok(Math.abs(r.mat + r.labor + r.profit - r.price) < 1e-9);
});
test('custo do insumo proporcional ao que foi usado', () => {
  assert.equal(rowCost({ paid: 25, bought: 5, bu: 'kg', used: 500, uu: 'g' }), 2.5);
  assert.ok(Math.abs(rowCost({ paid: 18, bought: 30, bu: 'un', used: 3, uu: 'un' }) - 1.8) < 1e-9);
  assert.ok(Math.abs(rowCost({ paid: 8, bought: 900, bu: 'ml', used: 0.1, uu: 'L' }) - 0.8889) < 1e-3);
});
test('rowCost rejeita unidades incompatíveis e entradas inválidas', () => {
  assert.ok(Number.isNaN(rowCost({ paid: 25, bought: 5, bu: 'kg', used: 1, uu: 'L' })));
  assert.ok(Number.isNaN(rowCost({ paid: 25, bought: 0, bu: 'kg', used: 1, uu: 'g' })));
  assert.ok(Number.isNaN(rowCost({ paid: -1, bought: 5, bu: 'kg', used: 1, uu: 'g' })));
  assert.deepEqual(useOptions('kg'), ['g', 'kg']);
});
test('parseNum aceita vírgula e rejeita lixo', () => {
  assert.equal(parseNum('1.234,50'), 1234.5);
  assert.equal(parseNum('2,5'), 2.5);
  assert.ok(Number.isNaN(parseNum('abc')));
  assert.ok(Number.isNaN(parseNum('')));
});
test('validação barra entradas inválidas', () => {
  assert.equal(validate(base), null);
  assert.ok(validate({ ...base, margin: 100 }));
  assert.ok(validate({ ...base, units: 0 }));
  assert.ok(validate({ ...base, units: 1.5 }));
  assert.ok(validate({ ...base, extras: -1 }));
  assert.ok(validate({ ...base, items: [{ cost: NaN }] }));
  assert.ok(validate({ ...base, rate: 1e9 }));
});
