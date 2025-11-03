export class ProductId {
  private constructor(private readonly _value: string) {}

  static of(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('ProductId cannot be empty');
    }
    return new ProductId(value);
  }

  get value(): string {
    return this._value;
  }

  toString(): string {
    return this._value;
  }
}

export default ProductId;
