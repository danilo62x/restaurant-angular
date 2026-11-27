import type { CategoryId, ItemTag, MenuItem, Order } from './types';
import { getItemById } from './menu';

export interface MenuFilters {
  query?: string;
  category?: CategoryId | 'all';
  veg?: boolean;
  maxPrice?: number;
}

/**
 * Filter the menu. Search matches the slug and the (already translated) name
 * passed via `names` (slug -> localized name) so search works in any language.
 */
export function filterMenu(items: MenuItem[], f: MenuFilters, names: Record<string, string> = {}): MenuItem[] {
  let out = items;
  if (f.category && f.category !== 'all') out = out.filter((i) => i.category === f.category);
  if (f.veg) out = out.filter((i) => i.tags.includes('veg'));
  if (f.maxPrice != null) out = out.filter((i) => i.price <= f.maxPrice!);
  if (f.query) {
    const q = f.query.trim().toLowerCase();
    out = out.filter(
      (i) => i.slug.toLowerCase().includes(q) || (names[i.slug] ?? '').toLowerCase().includes(q)
    );
  }
  return out;
}

export function relatedItems(item: MenuItem, all: MenuItem[], limit = 3): MenuItem[] {
  const byId = item.related.map((id) => getItemById(id)).filter(Boolean) as MenuItem[];
  if (byId.length >= limit) return byId.slice(0, limit);
  const sameCat = all.filter((i) => i.category === item.category && i.id !== item.id && !item.related.includes(i.id));
  return [...byId, ...sameCat].slice(0, limit);
}

export const TAGS: ItemTag[] = ['veg', 'picante', 'novo'];

export function popularItems(items: MenuItem[], limit = 6): MenuItem[] {
  return [...items].filter((i) => i.available).sort((a, b) => b.rating - a.rating).slice(0, limit);
}

// ---- Order metrics ------------------------------------------------------

export interface OrderMetrics {
  revenueToday: number;
  ordersToday: number;
  avgTicket: number;
  itemsSold: number;
  activeOrders: number;
}

export function computeMetrics(orders: Order[]): OrderMetrics {
  const today = new Date().toDateString();
  const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const revenueToday = todayOrders.reduce((s, o) => s + o.total, 0);
  const itemsSold = todayOrders.reduce((s, o) => s + o.lines.reduce((n, l) => n + l.qty, 0), 0);
  const active = orders.filter((o) => o.status !== 'delivered').length;
  return {
    revenueToday,
    ordersToday: todayOrders.length,
    avgTicket: todayOrders.length ? revenueToday / todayOrders.length : 0,
    itemsSold,
    activeOrders: active,
  };
}

export function ordersByStatus(orders: Order[]) {
  return {
    received: orders.filter((o) => o.status === 'received'),
    preparing: orders.filter((o) => o.status === 'preparing'),
    ready: orders.filter((o) => o.status === 'ready'),
    on_the_way: orders.filter((o) => o.status === 'on_the_way'),
    delivered: orders.filter((o) => o.status === 'delivered'),
  };
}
