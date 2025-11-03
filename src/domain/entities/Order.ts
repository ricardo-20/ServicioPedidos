import OrderId from '../value-objects/OrderId.js';
import OrderItem from './OrderItem.js';
import ProductId from '../value-objects/ProductId.js';
import Quantity from '../value-objects/Quantity.js';
import Money from '../value-objects/Money.js';
import { OrderCreated } from '../events/OrderCreated.js';
import { ItemAdded } from '../events/ItemAdded.js';

export class Order {
  private readonly _items: OrderItem[] = [];
  private readonly _events: any[] = [];

  private constructor(public readonly id: OrderId, public readonly createdAt: Date = new Date()) {}

  static create(id?: OrderId): Order {
    const oid = id ?? OrderId.create();
    const order = new Order(oid);
    order.recordEvent(new OrderCreated(order.id.value));
    return order;
  }

  addItem(productId: ProductId, quantity: Quantity, unitPrice: Money): void {
    //regla de dominio, agregar item
    // same-currency invariant handled by Money operations
    // if item exists, increase quantity
    const idx = this._items.findIndex(i => i.productId.value === productId.value && i.unitPrice.currency === unitPrice.currency);
    if (idx >= 0) {
      const existing = this._items[idx];
      this._items[idx] = existing.withAddedQuantity(quantity);
    } else {
      this._items.push(new OrderItem(productId, quantity, unitPrice));
    }

    this.recordEvent(new ItemAdded(this.id.value, productId.value, quantity.value, unitPrice.minorUnits, unitPrice.currency));
  }

  items(): ReadonlyArray<OrderItem> {
    return this._items.slice();
  }

  totalPerCurrency(): Map<string, Money> {
    const map = new Map<string, Money>();
    for (const item of this._items) {
      const currency = item.unitPrice.currency;
      const itemTotal = item.total();
      const prev = map.get(currency);
      map.set(currency, prev ? prev.add(itemTotal) : itemTotal);
    }
    return map;
  }

  // domain events support
  private recordEvent(e: any) {
    this._events.push(e);
  }

  pullEvents(): any[] {
    const out = this._events.slice();
    this._events.length = 0;
    return out;
  }
}

export default Order;
