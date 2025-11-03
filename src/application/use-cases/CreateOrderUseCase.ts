import { Result, success, failure } from '../shared/Result.js';
import { CreateOrderDto  } from '../dto/create-order-dto.js';
import  {createOrderSchema}  from '../dto/order.dto.js'
import { ValidationError } from '../errors.js';
import Order from '../../domain/entities/Order.js';
import OrderId from '../../domain/value-objects/OrderId.js';
import type OrderRepository from '../ports/OrderRepository.js';
import type EventBus from '../ports/EventBus.js';


type CreateOrderError = ValidationError;

export class CreateOrderUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly eventBus: EventBus,
   
  ) {}

  async execute(dto: CreateOrderDto): Promise<Result<Order, CreateOrderError>> {
    const parsed = createOrderSchema.safeParse(dto);
    if (!parsed.success) {
      return failure(new ValidationError('Invalid create order data', { 
        issues: parsed.error.issues 
      }));
    }

    const orderId = parsed.data.orderId ? 
      OrderId.create(parsed.data.orderId) : 
      OrderId.create();

    if (await this.orderRepo.exists(orderId)) {
      return failure(new ValidationError('Order ID already exists'));
    }

    const order = Order.create(orderId);
    await this.orderRepo.save(order);
    await this.eventBus.publish(order.pullEvents());

    return success(order);
  }
}

export default CreateOrderUseCase;