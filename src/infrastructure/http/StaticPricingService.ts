import Money from '../../domain/value-objects/Money.js';
import ProductId from '../../domain/value-objects/ProductId.js';
import type PricingService from '../../application/ports/PricingService.js';
import { Result, success, failure } from '../../application/shared/Result.js';
import AppError from '../../application/errors.js';

export class StaticPricingService implements PricingService {
 constructor(private readonly simulateErrors = false) {}

  private readonly prices = new Map<string, Money>([
    ['LAPTOP-001', Money.fromDecimal(999.99, 'USD')],
    ['PHONE-001', Money.fromDecimal(599.99, 'USD')],
    ['TABLET-001', Money.fromDecimal(299.99, 'USD')],
    ['WATCH-001', Money.fromDecimal(199.99, 'USD')],
    ['LAPTOP-002', Money.fromDecimal(899.99, 'EUR')],
    ['PHONE-002', Money.fromDecimal(549.99, 'EUR')]
  ]);

  private async simulateNetworkDelay(): Promise<void> {
    const delay = Math.floor(Math.random() * 200) + 100; // 100-300ms
    await new Promise(resolve => setTimeout(resolve, delay));
  }

  async getPrice(productId: ProductId): Promise<Result<Money, AppError>> {
    try {
      await this.simulateNetworkDelay();

      const price = this.prices.get(productId.value);
      if (!price) {
        return failure(new AppError(
          `Price not found for product ${productId.value}`,
          'NOT_FOUND',
          { productId: productId.value }
        ));
      }

      // Aumentamos la probabilidad para que los tests sean más rápidos
     /* if (Math.random() < 0.1) { // 10% probabilidad
        throw new Error('Network timeout');
      }*/
      if (this.simulateErrors && Math.random() < 0.1) {
        throw new Error('Network timeout');
      }


      return success(price);
    } catch (error) {
      return failure(new AppError(
        'Failed to get price from external service',
        'INFRA_ERROR',
        { cause: error, productId: productId.value }
      ));
    }
  }
}

export default StaticPricingService;