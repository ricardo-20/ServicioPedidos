import ProductId from '../value-objects/ProductId.js';
import Quantity from '../value-objects/Quantity.js';
import Money from '../value-objects/Money.js';

export class OrderItem {
  constructor(
    public readonly productId: ProductId,
    public readonly quantity: Quantity,
    public readonly unitPrice: Money
  ) {
    // invariants: currency of unitPrice validated by Money
  }

  total(): Money {
    return this.unitPrice.multiply(this.quantity.value);
  }

  withAddedQuantity(q: Quantity): OrderItem {
    const newQty = this.quantity.add(q);
    return new OrderItem(this.productId, newQty, this.unitPrice);
  }
}

export default OrderItem;
