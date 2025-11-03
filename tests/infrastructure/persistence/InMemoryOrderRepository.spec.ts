import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryOrderRepository } from '../../../src/infrastructure/persistence/InMemoryOrderRepository.js';
import Order from '../../../src/domain/entities/Order.js';
import OrderId from '../../../src/domain/value-objects/OrderId.js';
import ProductId from '../../../src/domain/value-objects/ProductId.js';
import Quantity from '../../../src/domain/value-objects/Quantity.js';
import Money from '../../../src/domain/value-objects/Money.js';
import { Success, Failure } from '../../../src/application/shared/Result.js';
import AppError from '../../../src/application/errors.js';

describe('InMemoryOrderRepository', () => {
  let repo: InMemoryOrderRepository;

  beforeEach(() => {
    repo = new InMemoryOrderRepository();
  });

  it('saves and finds an order', async () => {
    const order = Order.create(OrderId.create('test-1'));
    const saveResult = await repo.save(order);
    expect(saveResult instanceof Success).toBe(true);

    const findResult = await repo.findById(order.id);
    expect(findResult instanceof Success).toBe(true);
    if (findResult instanceof Success) {
      expect(findResult.value.id.value).toBe('test-1');
    }
  });

  it('returns not found for non-existent order', async () => {
    const findResult = await repo.findById(OrderId.create('non-existent'));
    expect(findResult instanceof Failure).toBe(true);
    if (findResult instanceof Failure) {
      expect(findResult.error instanceof AppError).toBe(true);
      expect(findResult.error.code).toBe('NOT_FOUND');
    }
  });

  it('checks if order exists', async () => {
    const order = Order.create(OrderId.create('test-2'));
    const saveResult = await repo.save(order);
    expect(saveResult instanceof Success).toBe(true);

    const exists = await repo.exists(order.id);
    expect(exists).toBe(true);

    const notExists = await repo.exists(OrderId.create('non-existent'));
    expect(notExists).toBe(false);
  });

  it('preserves order items when saving and finding', async () => {
    const order = Order.create(OrderId.create('test-3'));
    order.addItem(
      ProductId.of('p1'),
      Quantity.of(2),
      Money.fromDecimal(10.5, 'USD')
    );

    await repo.save(order);
    const findResult = await repo.findById(order.id);
    
    expect(findResult instanceof Success).toBe(true);
    if (findResult instanceof Success) {
      const found = findResult.value;
      const items = found.items();
      expect(items.length).toBe(1);
      expect(items[0].productId.value).toBe('p1');
      expect(items[0].quantity.value).toBe(2);
      expect(items[0].unitPrice.toDecimal()).toBe(10.5);
    }
  });

  it('clears all orders', async () => {
    const order = Order.create(OrderId.create('test-4'));
    await repo.save(order);
    expect(repo.size).toBe(1);

    repo.clear();
    expect(repo.size).toBe(0);
    
    const findResult = await repo.findById(order.id);
    expect(findResult instanceof Failure).toBe(true);
  });
});