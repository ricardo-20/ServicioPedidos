export class OrderId {
  private constructor(private readonly _value: string) {}

  static create(value?: string) {
    if (value != null && value.trim().length === 0) {
      throw new Error('OrderId cannot be empty');
    }
    return new OrderId(value ?? OrderId.generate());
  }

  static generate(): string {
    // simple random id (no external deps). Use timestamp+random to reduce collisions.
    return `order_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
  }

  get value(): string {
    return this._value;
  }

  toString(): string {
    return this._value;
  }
}

export default OrderId;
