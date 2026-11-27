import { Injectable, effect, signal } from '@angular/core';
import { MENU_ITEMS, photoUrl } from '../../data/menu';
import { ORDERS, nextStatus } from '../../data/orders';
import type { CartItem, MenuItem, Order, OrderType, PaymentMethod } from '../../data/types';

const img = (seed: string) => photoUrl(seed, 0);

const STORAGE_KEY = 'rt-data';

export interface PlaceOrderInput {
  customer: string;
  phone: string;
  address?: string;
  type: OrderType;
  lines: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
}

interface Persisted {
  items: MenuItem[];
  orders: Order[];
}

function load(): Persisted {
  const fallback: Persisted = { items: MENU_ITEMS, orders: ORDERS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { items: s.items ?? MENU_ITEMS, orders: s.orders ?? ORDERS };
    }
  } catch {}
  return fallback;
}

let itemSeq = 1000;
let orderSeq = 4826;

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  private initial = load();

  readonly items = signal<MenuItem[]>(this.initial.items);
  readonly orders = signal<Order[]>(this.initial.orders);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ state: { items: this.items(), orders: this.orders() } })
        );
      } catch {}
    });
  }

  // Menu management
  addItem(
    data: Omit<MenuItem, 'id' | 'image' | 'options' | 'addOns' | 'related' | 'rating' | 'prepMinutes'>
  ): MenuItem {
    const id = ++itemSeq;
    const item: MenuItem = {
      ...data,
      id,
      image: img(data.slug || `item${id}`),
      rating: 4.5,
      prepMinutes: 20,
      options: [],
      addOns: [],
      related: [],
    };
    this.items.update((arr) => [item, ...arr]);
    return item;
  }

  updateItem(id: number, patch: Partial<MenuItem>) {
    this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  toggleAvailable(id: number) {
    this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, available: !i.available } : i)));
  }

  removeItem(id: number) {
    this.items.update((arr) => arr.filter((i) => i.id !== id));
  }

  // Orders / KDS
  /** Advance an order to the next status in the flow (KDS "próximo" button). */
  advanceOrderStatus(code: string) {
    this.orders.update((arr) =>
      arr.map((o) => {
        if (o.code !== code) return o;
        const next = nextStatus(o.status, o.type);
        return next ? { ...o, status: next } : o;
      })
    );
  }

  placeOrder(input: PlaceOrderInput): Order {
    const code = `RT-${++orderSeq}`;
    const order: Order = {
      code,
      type: input.type,
      status: 'received',
      customer: input.customer,
      phone: input.phone,
      address: input.address,
      lines: input.lines.map((l) => ({
        itemId: l.itemId,
        nameKey: l.nameKey,
        qty: l.qty,
        unitPrice: l.unitPrice,
        options: l.options,
        addOns: l.addOns,
        note: l.note,
      })),
      subtotal: input.subtotal,
      deliveryFee: input.deliveryFee,
      discount: input.discount,
      total: input.total,
      createdAt: new Date().toISOString(),
      etaMinutes: input.type === 'delivery' ? 45 : 25,
      paymentMethod: input.paymentMethod,
    };
    this.orders.update((arr) => [order, ...arr]);
    return order;
  }

  reset() {
    this.items.set(MENU_ITEMS);
    this.orders.set(ORDERS);
  }
}
