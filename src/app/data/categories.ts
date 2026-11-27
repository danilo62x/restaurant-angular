import type { Category, CategoryId } from './types';

export const CATEGORIES: Category[] = [
  { id: 'entradas', slug: 'entradas', icon: 'utensils', order: 1 },
  { id: 'principais', slug: 'principais', icon: 'beef', order: 2 },
  { id: 'massas', slug: 'massas', icon: 'wheat', order: 3 },
  { id: 'pizzas', slug: 'pizzas', icon: 'pizza', order: 4 },
  { id: 'bebidas', slug: 'bebidas', icon: 'cup', order: 5 },
  { id: 'sobremesas', slug: 'sobremesas', icon: 'cake', order: 6 },
];

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}
