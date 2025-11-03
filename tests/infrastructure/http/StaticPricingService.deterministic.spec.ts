
import { describe, it, expect, vi } from 'vitest';
import { StaticPricingService } from '../../../src/infrastructure/http/StaticPricingService.js';
import ProductId from '../../../src/domain/value-objects/ProductId.js';
import { Success, Failure } from '../../../src/application/shared/Result.js';
import AppError from '../../../src/application/errors.js';

describe('StaticPricingService (Deterministic)', () => {
  it('returns price for known product', async () => {
    const service = new StaticPricingService();
    const result = await service.getPrice(ProductId.of('LAPTOP-001'));
    
    expect(result).toBeInstanceOf(Success);
    if (result instanceof Success) {
      expect(result.value.currency).toBe('USD');
      expect(result.value.toDecimal()).toBe(999.99);
    }
  });

  it('returns not found error for unknown product', async () => {
    const service = new StaticPricingService();
    const result = await service.getPrice(ProductId.of('UNKNOWN'));
    
    expect(result).toBeInstanceOf(Failure);
    if (result instanceof Failure) {
      expect(result.error).toBeInstanceOf(AppError);
      expect(result.error.code).toBe('NOT_FOUND');
      expect(result.error.metadata?.productId).toBe('UNKNOWN');
    }
  });

  it('supports multiple currencies', async () => {
    const service = new StaticPricingService();
    const usdResult = await service.getPrice(ProductId.of('PHONE-001'));
    const eurResult = await service.getPrice(ProductId.of('PHONE-002'));
    
    expect(usdResult).toBeInstanceOf(Success);
    expect(eurResult).toBeInstanceOf(Success);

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
    
    expect(elapsed).toBeGreaterThanOrEqual(100);
    expect(elapsed).toBeLessThan(400);
  });

  it('returns infra error on network failure deterministically', async () => {
    const service = new StaticPricingService();
    // Mock Math.random to force the network error condition
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.05);

    const result = await service.getPrice(ProductId.of('LAPTOP-001'));

    expect(result).toBeInstanceOf(Failure);
    if (result instanceof Failure) {
      expect(result.error).toBeInstanceOf(AppError);
      expect(result.error.code).toBe('INFRA_ERROR');
      expect(result.error.metadata?.productId).toBe('LAPTOP-001');
    }

    // Restore original Math.random
    randomSpy.mockRestore();
  });
});
