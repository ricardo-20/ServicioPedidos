import DomainEvent from '../../domain/events/DomainEvent.js';
import { Result, success } from '../../application/shared/Result.js';
import type EventBus from '../../application/ports/EventBus.js';
import AppError from '../../application/errors.js';

export class NoopEventBus implements EventBus {
  async publish(_events: DomainEvent[]): Promise<Result<void, AppError>> {
    return success(undefined);
  }
}