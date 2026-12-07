function finalPrice(items, coupon, minimumAmountForDiscount) {
  let subtotal = 0;
  for (const item of items) {
    subtotal += item.price * item.quantity;
  }

  let discount = 0;
  if (coupon != null && subtotal >= coupon.minimum) {
    discount = coupon.type === 'PERCENT' ? (subtotal * coupon.value) / 100 : coupon.value;
  }
  if (discount > subtotal) {
    discount = subtotal;
  }

  let shipping = 0;
  if (subtotal - discount < 50) {
    shipping = 8;
  }

  return subtotal - discount + shipping;
}

module.exports = { finalPrice };
