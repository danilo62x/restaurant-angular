import { Injectable, computed, effect, signal } from '@angular/core';
import type { CartItem, Coupon, MenuItem, OrderType } from '../../data/types';

/** Demo coupons. Kept visible in the cart help text. */
export const COUPONS: Record<string, Coupon> = {
  RESTA10: { code: 'RESTA10', percent: 0.1 },
  DELIVERY20: { code: 'DELIVERY20', percent: 0.2 },
};

export const DELIVERY_FEE = 9.9;

/** Unit price for a configured item: base + option deltas + add-on prices. */
export function computeUnitPrice(item: MenuItem, options: Record<string, string>, addOns: string[]): number {
  let price = item.price;
  for (const group of item.options) {
    const chosen = options[group.id];
    const choice = group.choices.find((c) => c.id === chosen);
    if (choice) price += choice.priceDelta;
  }
  for (const id of addOns) {
    const add = item.addOns.find((a) => a.id === id);
    if (add) price += add.price;
  }
  return price;
}

/** Stable key so identical configurations stack into one line. */
function lineKey(itemId: number, options: Record<string, string>, addOns: string[], note: string): string {
  const opt = Object.entries(options).sort().map(([k, v]) => `${k}:${v}`).join(',');
  const add = [...addOns].sort().join(',');
  return [itemId, opt, add, note.trim().toLowerCase()].join('|');
}

export interface AddInput {
  item: MenuItem;
  options: Record<string, string>;
  addOns: string[];
  note: string;
  qty: number;
}

const STORAGE_KEY = 'rt-cart';

interface Persisted {
  items: CartItem[];
  orderType: OrderType;
  coupon: Coupon | null;
}

function loadPersisted(): Persisted {
  const fallback: Persisted = { items: [], orderType: 'delivery', coupon: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return {
        items: s.items ?? [],
        orderType: s.orderType ?? 'delivery',
        coupon: s.coupon ?? null,
      };
    }
  } catch {}
  return fallback;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>([]);
  readonly orderType = signal<OrderType>('delivery');
  readonly coupon = signal<Coupon | null>(null);

  readonly count = computed(() => this.items().reduce((s, i) => s + i.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((s, i) => s + i.unitPrice * i.qty, 0));
  readonly discount = computed(() => {
    const c = this.coupon();
    return c ? this.subtotal() * c.percent : 0;
  });
  readonly deliveryFee = computed(() => {
    if (this.orderType() === 'pickup') return 0;
    return this.items().length ? DELIVERY_FEE : 0;
  });
  readonly total = computed(() => Math.max(0, this.subtotal() - this.discount() + this.deliveryFee()));

  constructor() {
    const persisted = loadPersisted();
    this.items.set(persisted.items);
    this.orderType.set(persisted.orderType);
    this.coupon.set(persisted.coupon);

    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ state: { items: this.items(), orderType: this.orderType(), coupon: this.coupon() } })
        );
      } catch {}
    });
  }

  addConfigured({ item, options, addOns, note, qty }: AddInput) {
    const unitPrice = computeUnitPrice(item, options, addOns);
    const id = lineKey(item.id, options, addOns, note);
    const existing = this.items().find((i) => i.id === id);
    if (existing) {
      this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)));
    } else {
      const line: CartItem = {
        id,
        itemId: item.id,
        slug: item.slug,
        nameKey: item.slug,
        image: item.image,
        basePrice: item.price,
        options,
        addOns,
        note,
        qty,
        unitPrice,
      };
      this.items.update((arr) => [...arr, line]);
    }
  }

  removeItem(id: string) {
    this.items.update((arr) => arr.filter((i) => i.id !== id));
  }

  setQty(id: string, qty: number) {
    this.items.update((arr) => arr.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)));
  }

  increment(id: string) {
    const i = this.items().find((x) => x.id === id);
    if (i) this.setQty(id, i.qty + 1);
  }

  decrement(id: string) {
    const i = this.items().find((x) => x.id === id);
    if (i) this.setQty(id, i.qty - 1);
  }

  clear() {
    this.items.set([]);
    this.coupon.set(null);
  }

  setOrderType(type: OrderType) {
    this.orderType.set(type);
  }

  applyCoupon(code: string): boolean {
    const found = COUPONS[code.trim().toUpperCase()];
    if (!found) return false;
    this.coupon.set(found);
    return true;
  }

  removeCoupon() {
    this.coupon.set(null);
  }
}
