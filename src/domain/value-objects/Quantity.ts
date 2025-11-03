export class Quantity {
  private constructor(private readonly _value: number) {}

  static of(value: number) {
    if (!Number.isInteger(value) || value <= 0) {
      throw new Error('Quantity must be an integer greater than 0');
    }
    return new Quantity(value);
  }

  get value(): number {
    return this._value;
  }

  add(other: Quantity): Quantity {
    return new Quantity(this._value + other._value);
  }
}

export default Quantity;
