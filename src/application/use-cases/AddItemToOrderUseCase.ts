import { Result, success, failure } from '../shared/Result.js';
import { AddItemToOrderDto } from '../dto/add-item-to-order-dto.js';
import  { addItemToOrderSchema } from '../dto/order.dto.js';
import { ValidationError, NotFoundError, } from '../errors.js';
import Order from '../../domain/entities/Order.js';
import OrderId from '../../domain/value-objects/OrderId.js';
import ProductId from '../../domain/value-objects/ProductId.js';
import Quantity from '../../domain/value-objects/Quantity.js';
import type OrderRepository from '../ports/OrderRepository.js';
import type PricingService from '../ports/PricingService.js';
import type EventBus from '../ports/EventBus.js';

type AddItemError = ValidationError | NotFoundError;

export class AddItemToOrderUseCase {
  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly pricingService: PricingService,
    private readonly eventBus: EventBus
  ) {}

  async execute(dto: AddItemToOrderDto): Promise<Result<Order, AddItemError>> {
    const parsed = addItemToOrderSchema.safeParse(dto);
    if (!parsed.success) {
      return failure(new ValidationError('Invalid add item data', { 
        issues: parsed.error.issues 
      }));
    }

    const orderId = OrderId.create(parsed.data.orderId);
    const orderResult = await this.orderRepo.findById(orderId);
    
    if (!orderResult.success) {
      return failure(new NotFoundError(`Order ${orderId} not found`));
    }
    
    const order = orderResult.value;

    const productId = ProductId.of(parsed.data.productId);
    const quantity = Quantity.of(parsed.data.quantity);
    
    const priceResult = await this.pricingService.getPrice(productId);
    if (!priceResult.success) {
      return failure(priceResult.error);
    }
    const price = priceResult.value;
    order.addItem(productId, quantity, price);
    
    await this.orderRepo.save(order);
    await this.eventBus.publish(order.pullEvents());

    return success(order);
  }
}

export default AddItemToOrderUseCase;