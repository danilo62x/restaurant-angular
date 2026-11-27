// ---- Menu ---------------------------------------------------------------

export type CategoryId =
  | 'entradas'
  | 'principais'
  | 'massas'
  | 'pizzas'
  | 'bebidas'
  | 'sobremesas';

export interface Category {
  id: CategoryId;
  slug: CategoryId;
  icon: string;
  /** Order in tabs / sections */
  order: number;
}

export type ItemTag = 'veg' | 'picante' | 'novo';

/** A single radio-group of options (e.g. "Tamanho"), exactly one is chosen. */
export interface OptionGroup {
  /** stable id used in translation keys: menu.options.<id>.* */
  id: string;
  required: boolean;
  choices: OptionChoice[];
}

export interface OptionChoice {
  id: string;
  /** price delta added to base price */
  priceDelta: number;
}

/** A multi-select add-on (e.g. "Bacon extra", each adds its price). */
export interface AddOn {
  id: string;
  price: number;
}

export interface MenuItem {
  id: number;
  slug: string;
  category: CategoryId;
  /** base price */
  price: number;
  /** picsum seed -> photo */
  image: string;
  tags: ItemTag[];
  available: boolean;
  rating: number;
  prepMinutes: number;
  options: OptionGroup[];
  addOns: AddOn[];
  /** ids of related items (same category fallback if empty) */
  related: number[];
}

// ---- Cart ---------------------------------------------------------------

export interface CartItem {
  /** unique per item + chosen options + add-ons + note */
  id: string;
  itemId: number;
  slug: string;
  /** resolved display name (already translated at add time is avoided; store key) */
  nameKey: string;
  image: string;
  basePrice: number;
  /** chosen option choice id per group: { size: 'm' } */
  options: Record<string, string>;
  /** selected add-on ids */
  addOns: string[];
  note: string;
  qty: number;
  /** unit price incl. options + add-ons, cached for display */
  unitPrice: number;
}

export interface Coupon {
  code: string;
  /** discount fraction, e.g. 0.1 = 10% */
  percent: number;
}

export type OrderType = 'delivery' | 'pickup';

// ---- Orders -------------------------------------------------------------

export type OrderStatus = 'received' | 'preparing' | 'ready' | 'on_the_way' | 'delivered';

export interface OrderLine {
  itemId: number;
  nameKey: string;
  qty: number;
  unitPrice: number;
  options: Record<string, string>;
  addOns: string[];
  note: string;
}

export interface Order {
  /** short tracking code, e.g. "RT-4821" */
  code: string;
  type: OrderType;
  status: OrderStatus;
  customer: string;
  phone: string;
  address?: string;
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  /** ISO timestamp of creation */
  createdAt: string;
  /** estimated minutes to completion */
  etaMinutes: number;
  paymentMethod: PaymentMethod;
}

export type PaymentMethod = 'pix' | 'card' | 'cash';

// ---- Dashboard ----------------------------------------------------------

export interface SalesSeries {
  categories: string[];
  revenue: number[];
  orders: number[];
}

export interface TopItem {
  itemId: number;
  nameKey: string;
  sold: number;
  revenue: number;
}
