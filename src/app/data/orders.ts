import type { Order, OrderStatus, SalesSeries, TopItem } from './types';

/** Ordered KDS flow. advanceOrderStatus walks this array. */
export const ORDER_FLOW: OrderStatus[] = ['received', 'preparing', 'ready', 'on_the_way', 'delivered'];

export const STATUS_META: Record<OrderStatus, { icon: string; color: string }> = {
  received: { icon: 'inbox', color: '#0ba5ec' },
  preparing: { icon: 'flame', color: '#f79009' },
  ready: { icon: 'check-circle', color: '#12b76a' },
  on_the_way: { icon: 'bike', color: '#465fff' },
  delivered: { icon: 'check', color: '#475467' },
};

/** Next status in the flow, or null if already delivered. Pickup skips on_the_way. */
export function nextStatus(status: OrderStatus, type: 'delivery' | 'pickup'): OrderStatus | null {
  const flow = type === 'pickup' ? ORDER_FLOW.filter((s) => s !== 'on_the_way') : ORDER_FLOW;
  const i = flow.indexOf(status);
  if (i < 0 || i >= flow.length - 1) return null;
  return flow[i + 1];
}

const minsAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();

export const ORDERS: Order[] = [
  {
    code: 'RT-4821', type: 'delivery', status: 'preparing', customer: 'Marina Souza', phone: '(11) 98888-1010',
    address: 'Rua das Acácias, 245 — Pinheiros, SP',
    lines: [
      { itemId: 15, nameKey: 'pizza-margherita', qty: 1, unitPrice: 59, options: { pizzaSize: 'media' }, addOns: ['borda'], note: '' },
      { itemId: 19, nameKey: 'suco-laranja', qty: 2, unitPrice: 14, options: { size: 'p' }, addOns: [], note: 'sem açúcar' },
    ],
    subtotal: 87, deliveryFee: 9.9, discount: 0, total: 96.9, createdAt: minsAgo(8), etaMinutes: 35, paymentMethod: 'pix',
  },
  {
    code: 'RT-4822', type: 'pickup', status: 'received', customer: 'Carlos Lima', phone: '(11) 97777-2020',
    lines: [
      { itemId: 6, nameKey: 'file-mignon-grelhado', qty: 1, unitPrice: 84.9, options: { meatPoint: 'aoponto' }, addOns: ['bacon'], note: '' },
      { itemId: 22, nameKey: 'caipirinha', qty: 1, unitPrice: 24, options: { ice: 'comgelo' }, addOns: [], note: '' },
    ],
    subtotal: 108.9, deliveryFee: 0, discount: 0, total: 108.9, createdAt: minsAgo(3), etaMinutes: 30, paymentMethod: 'card',
  },
  {
    code: 'RT-4823', type: 'delivery', status: 'ready', customer: 'Ana Pereira', phone: '(11) 96666-3030',
    address: 'Av. Brasil, 1200 — Jardins, SP',
    lines: [
      { itemId: 11, nameKey: 'spaghetti-carbonara', qty: 2, unitPrice: 48, options: { point: 'aldente' }, addOns: ['cheese'], note: '' },
    ],
    subtotal: 106, deliveryFee: 9.9, discount: 10.6, total: 105.3, createdAt: minsAgo(18), etaMinutes: 40, paymentMethod: 'pix',
  },
  {
    code: 'RT-4824', type: 'delivery', status: 'on_the_way', customer: 'Roberto Dias', phone: '(11) 95555-4040',
    address: 'Rua Augusta, 980 — Consolação, SP',
    lines: [
      { itemId: 16, nameKey: 'pizza-calabresa', qty: 1, unitPrice: 62, options: { pizzaSize: 'media' }, addOns: ['catupiry'], note: 'bem assada' },
      { itemId: 20, nameKey: 'refrigerante-lata', qty: 2, unitPrice: 8, options: {}, addOns: [], note: '' },
    ],
    subtotal: 78, deliveryFee: 9.9, discount: 0, total: 87.9, createdAt: minsAgo(26), etaMinutes: 45, paymentMethod: 'cash',
  },
  {
    code: 'RT-4825', type: 'pickup', status: 'delivered', customer: 'Juliana Castro', phone: '(11) 94444-5050',
    lines: [
      { itemId: 23, nameKey: 'petit-gateau', qty: 2, unitPrice: 38, options: {}, addOns: ['scoop'], note: '' },
    ],
    subtotal: 76, deliveryFee: 0, discount: 0, total: 76, createdAt: minsAgo(55), etaMinutes: 20, paymentMethod: 'pix',
  },
  {
    code: 'RT-4826', type: 'delivery', status: 'received', customer: 'Felipe Nunes', phone: '(11) 93333-6060',
    address: 'Rua Cardeal, 77 — Vila Mariana, SP',
    lines: [
      { itemId: 9, nameKey: 'picanha-fatiada', qty: 1, unitPrice: 89, options: { meatPoint: 'malpassado' }, addOns: ['farofa'], note: '' },
      { itemId: 17, nameKey: 'pizza-quatro-queijos', qty: 1, unitPrice: 76, options: { pizzaSize: 'grande' }, addOns: [], note: '' },
    ],
    subtotal: 165, deliveryFee: 9.9, discount: 0, total: 174.9, createdAt: minsAgo(1), etaMinutes: 50, paymentMethod: 'card',
  },
];

// ---- Dashboard series (mock, last 7 days + top items) -------------------

export const SALES_SERIES: SalesSeries = {
  categories: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  revenue: [2840, 3120, 2980, 3450, 5210, 6890, 5640],
  orders: [42, 48, 45, 53, 78, 102, 88],
};

export const TOP_ITEMS: TopItem[] = [
  { itemId: 15, nameKey: 'pizza-margherita', sold: 186, revenue: 10974 },
  { itemId: 9, nameKey: 'picanha-fatiada', sold: 142, revenue: 12638 },
  { itemId: 11, nameKey: 'spaghetti-carbonara', sold: 128, revenue: 6144 },
  { itemId: 6, nameKey: 'file-mignon-grelhado', sold: 119, revenue: 9389 },
  { itemId: 16, nameKey: 'pizza-calabresa', sold: 104, revenue: 5408 },
];
