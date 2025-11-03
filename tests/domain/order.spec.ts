import { describe, it, expect } from 'vitest';

import Order from '../../src/domain/entities/Order.js';
import OrderId from '../../src/domain/value-objects/OrderId.js';
import ProductId from '../../src/domain/value-objects/ProductId.js';
import Quantity from '../../src/domain/value-objects/Quantity.js';
import Money from '../../src/domain/value-objects/Money.js';

describe('Order aggregate', () => {
  it('creates order, adds items and computes totals per currency', () => {
    const order = Order.create(OrderId.create('o-1'));

    const prodA = ProductId.of('prod-A');
    const prodB = ProductId.of('prod-B');

    order.addItem(prodA, Quantity.of(2), Money.fromDecimal(10, 'USD')); // 2 * 10 = 20 USD
    order.addItem(prodB, Quantity.of(1), Money.fromDecimal(5.5, 'EUR'));// 5.5 EUR
    order.addItem(prodA, Quantity.of(1), Money.fromDecimal(10, 'USD')); // adds 1 more USD => total prodA 3 * 10 = 30

    const totals = order.totalPerCurrency();

    const usd = totals.get('USD');
    const eur = totals.get('EUR');

    expect(usd).toBeDefined();
    expect(usd?.minorUnits).toBe(3000); // 30.00 USD -> 3000 cents

    expect(eur).toBeDefined();
    expect(eur?.minorUnits).toBe(550); // 5.50 EUR -> 550 cents
  });

  it('records and pulls domain events', () => {
    const order = Order.create(OrderId.create('o-2'));
    const prod = ProductId.of('p-1');
    order.addItem(prod, Quantity.of(1), Money.fromDecimal(1, 'USD'));

    const events = order.pullEvents();
    // first test expects OrderCreated and one ItemAdded
    expect(events.length).toBeGreaterThanOrEqual(2);

    const afterPull = order.pullEvents();
    expect(afterPull.length).toBe(0);
  });
});
