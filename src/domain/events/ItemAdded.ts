import DomainEvent from './DomainEvent.js';

export class ItemAdded implements DomainEvent {
  readonly type = 'ItemAdded';
  readonly occurredAt: Date;
  constructor(
    public readonly orderId: string,
    public readonly productId: string,
    public readonly quantity: number,
    public readonly unitPriceMinorUnits: number,
    public readonly currency: string
  ) {
    this.occurredAt = new Date();
  }
}

export default ItemAdded;
