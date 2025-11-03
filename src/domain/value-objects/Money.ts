/**
 * Money value object using integer minor units (cents) to avoid floating point issues.
 * currency must be an ISO-like currency code (e.g. 'USD', 'EUR').
 */
export class Money {
  private constructor(
    private readonly _minorUnits: number,
    private readonly _currency: string
  ) {}

  static fromMinorUnits(minorUnits: number, currency: string) {
    if (!Number.isInteger(minorUnits)) throw new Error('minorUnits must be integer');
    if (!currency || currency.trim().length === 0) throw new Error('currency required');
    return new Money(minorUnits, currency.toUpperCase());
  }

  static fromDecimal(amount: number, currency: string) {
    if (typeof amount !== 'number' || Number.isNaN(amount)) throw new Error('amount must be a number');
    const minor = Math.round(amount * 100);
    return Money.fromMinorUnits(minor, currency);
  }

  get currency(): string {
    return this._currency;
  }

  get minorUnits(): number {
    return this._minorUnits;
  }

  toDecimal(): number {
    return this._minorUnits / 100;
  }

  add(other: Money): Money {
    if (other._currency !== this._currency) throw new Error('Cannot add Money with different currencies');
    return new Money(this._minorUnits + other._minorUnits, this._currency);
  }

  multiply(multiplier: number): Money {
    if (!Number.isInteger(multiplier) || multiplier < 0) throw new Error('multiplier must be a non-negative integer');
    return new Money(this._minorUnits * multiplier, this._currency);
  }

  equals(other: Money): boolean {
    return this._currency === other._currency && this._minorUnits === other._minorUnits;
  }
}

export default Money;
