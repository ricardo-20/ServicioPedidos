import { describe, it, expect } from 'vitest';
import { StaticPricingService } from '../../../src/infrastructure/http/StaticPricingService.js';
import ProductId from '../../../src/domain/value-objects/ProductId.js';
import { Success, Failure } from '../../../src/application/shared/Result.js';
import AppError from '../../../src/application/errors.js';

describe('StaticPricingService', () => {
  it('returns price for known product', async () => {
    const service = new StaticPricingService();
    const result = await service.getPrice(ProductId.of('LAPTOP-001'));
    
    expect(result instanceof Success).toBe(true);
    if (result instanceof Success) {
      expect(result.value.currency).toBe('USD');
      expect(result.value.toDecimal()).toBe(999.99);
    }
  });

  it('returns not found error for unknown product', async () => {
    const service = new StaticPricingService();
    const result = await service.getPrice(ProductId.of('UNKNOWN'));
    
    expect(result instanceof Failure).toBe(true);
    if (result instanceof Failure) {
      expect(result.error instanceof AppError).toBe(true);
      expect(result.error.code).toBe('NOT_FOUND');
      expect(result.error.metadata?.productId).toBe('UNKNOWN');
    }
  });

  it('supports multiple currencies', async () => {
    const service = new StaticPricingService();
    const usdResult = await service.getPrice(ProductId.of('PHONE-001'));
    const eurResult = await service.getPrice(ProductId.of('PHONE-002'));
    
    expect(usdResult instanceof Success && eurResult instanceof Success).toBe(true);
    if (usdResult instanceof Success && eurResult instanceof Success) {
      expect(usdResult.value.currency).toBe('USD');
      expect(eurResult.value.currency).toBe('EUR');
    }
  });

  it('simulates network delay', async () => {
    const service = new StaticPricingService();
    const start = Date.now();
    
    await service.getPrice(ProductId.of('LAPTOP-001'));
    const elapsed = Date.now() - start;
    
    expect(elapsed).toBeGreaterThanOrEqual(100); // mínimo delay
    expect(elapsed).toBeLessThanOrEqual(400); // máximo delay + margen
  });

  it('returns infra error on network failure', async () => {
    const service = new StaticPricingService();
    let foundError = false;
    
    // Intentamos hasta 20 veces con un timeout extendido
    for (let i = 0; i < 20 && !foundError; i++) {
      const result = await service.getPrice(ProductId.of('LAPTOP-001'));
      if (result instanceof Failure) {
        foundError = true;
        expect(result.error instanceof AppError).toBe(true);
        expect(result.error.code).toBe('INFRA_ERROR');
        expect(result.error.metadata?.productId).toBe('LAPTOP-001');
      }
    }
    
    expect(foundError).toBe(true);
  }, 6000); // 6 segundos de timeout
});