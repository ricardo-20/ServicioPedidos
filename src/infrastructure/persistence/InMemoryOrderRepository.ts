import Order from '../../domain/entities/Order.js';
import OrderId from '../../domain/value-objects/OrderId.js';
import type OrderRepository from '../../application/ports/OrderRepository.js';
import { Result, success, failure } from '../../application/shared/Result.js';
import AppError from '../../application/errors.js';

export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<string, Order>();

  async save(order: Order): Promise<Result<void, AppError>> {
    try {
      this.orders.set(order.id.value, order);
      return success(undefined);
    } catch (error) {
      return failure(new AppError(
        'Failed to save order',
        'INFRA_ERROR',
        { cause: error }
      ));
    }
  }

  async findById(id: OrderId): Promise<Result<Order, AppError>> {
    try {
      const order = this.orders.get(id.value);
      if (!order) {
        return failure(new AppError(
          `Order ${id.value} not found`,
          'NOT_FOUND',
          { orderId: id.value }
        ));
      }
      return success(order);
    } catch (error) {
      return failure(new AppError(
        'Failed to find order',
        'INFRA_ERROR',
        { cause: error }
      ));
    }
  }

  async exists(id: OrderId): Promise<boolean> {
    return this.orders.has(id.value);
  }

  // Métodos auxiliares para testing
  clear(): void {
    this.orders.clear();
  }

  get size(): number {
    return this.orders.size;
  }
}

export default InMemoryOrderRepository;