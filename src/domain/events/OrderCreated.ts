import DomainEvent from './DomainEvent.js';

export class OrderCreated implements DomainEvent {
  readonly type = 'OrderCreated';
  readonly occurredAt: Date;
  constructor(public readonly orderId: string) {
    this.occurredAt = new Date();
  }
}

export default OrderCreated;
