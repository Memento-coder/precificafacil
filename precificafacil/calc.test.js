import test from 'node:test';
import assert from 'node:assert/strict';
import { calc, validate, parseNum } from './calc.js';
const base = { items: [{ cost: 28 }], extras: 6, hours: 2, rate: 15, units: 6, margin: 30 };
test('margem sobre o preço', () => {
  const r = calc(base);
  assert.equal(r.batch, 64);
  assert.ok(Math.abs(r.price - 64 / 6 / 0.7) < 1e-9);
  assert.ok(Math.abs(r.profit / r.price - 0.3) < 1e-9);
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
