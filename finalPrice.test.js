const { test } = require('node:test');
const assert = require('node:assert/strict');
const { finalPrice } = require('./finalPrice');

test('sums item price * quantity with no coupon, no free shipping', () => {
  const items = [
    { price: 20, quantity: 2 }, // 40
    { price: 15, quantity: 1 }, // 15
  ];
  assert.equal(finalPrice(items, null, 0), 55);
});

test('charges $8 shipping when the subtotal stays under $50', () => {
  const items = [{ price: 10, quantity: 2 }]; // subtotal 20
  assert.equal(finalPrice(items, null, 0), 28);
});

test('applies a PERCENT coupon once the subtotal meets its minimum', () => {
  const items = [{ price: 100, quantity: 1 }];
  const coupon = { type: 'PERCENT', value: 10, minimum: 50 };
  assert.equal(finalPrice(items, coupon, 0), 90);
});

test('applies a fixed-value coupon', () => {
  const items = [{ price: 100, quantity: 1 }];
  const coupon = { type: 'FIXED', value: 15, minimum: 50 };
  assert.equal(finalPrice(items, coupon, 0), 85);
});

test('ignores the coupon when the subtotal is below its minimum', () => {
  const items = [{ price: 30, quantity: 1 }]; // subtotal 30
  const coupon = { type: 'PERCENT', value: 50, minimum: 50 };
  assert.equal(finalPrice(items, coupon, 0), 38); // no discount, +$8 shipping
});

test('never lets the discount exceed the subtotal', () => {
  const items = [{ price: 20, quantity: 1 }]; // subtotal 20
  const coupon = { type: 'FIXED', value: 100, minimum: 0 };
  assert.equal(finalPrice(items, coupon, 0), 8); // discount capped at 20, +$8 shipping
});

test('treats a missing coupon the same as no coupon', () => {
  const items = [{ price: 60, quantity: 1 }];
  assert.equal(finalPrice(items, undefined, 0), 60);
});
