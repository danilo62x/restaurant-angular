import type { MenuItem, OptionGroup, AddOn } from './types';

// Curated Unsplash set — food/restaurant (IDs verificados). Determinístico por seed.
const IMG: Record<string, string[]> = {
  food: ['1414235077428-338989a2e8c0', '1559339352-11d035aa65de', '1567620905732-2d1ec7ab7445', '1482049016688-2d3e1b311543', '1484980972926-edee96e0960d', '1546069901-ba9599a7e63c', '1473093226795-af9932fe5856', '1504754524776-8f4f37790ca0', '1513104890138-7c749659a591', '1529193591184-b1d58069ecdd', '1519984388953-d2406bc725e1', '1494390248081-4e521a5940db'],
  people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
};
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function imgCategory(seed: string): string {
  const s = seed.toLowerCase();
  if (/agent|client|user|person|team|member|author|testi|review|avatar|profile|staff/.test(s)) return 'people';
  return 'food';
}
function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
}
export function photoUrl(slug: string, i: number, w = 640, h = 480): string {
  const ids = IMG[imgCategory(slug)] ?? IMG['food'];
  return unsplash(ids[imgHash(`${slug}-${i}`) % ids.length], w, h);
}
const img = (seed: string) => photoUrl(seed, 0);

// Shared option / add-on presets — translation keys live under menu.options.* / menu.addons.*
const SIZE_3: OptionGroup = {
  id: 'size',
  required: true,
  choices: [
    { id: 'p', priceDelta: 0 },
    { id: 'm', priceDelta: 6 },
    { id: 'g', priceDelta: 12 },
  ],
};

const PIZZA_SIZE: OptionGroup = {
  id: 'pizzaSize',
  required: true,
  choices: [
    { id: 'broto', priceDelta: 0 },
    { id: 'media', priceDelta: 10 },
    { id: 'grande', priceDelta: 20 },
  ],
};

const PASTA_POINT: OptionGroup = {
  id: 'point',
  required: false,
  choices: [
    { id: 'normal', priceDelta: 0 },
    { id: 'aldente', priceDelta: 0 },
  ],
};

const MEAT_POINT: OptionGroup = {
  id: 'meatPoint',
  required: true,
  choices: [
    { id: 'malpassado', priceDelta: 0 },
    { id: 'aoponto', priceDelta: 0 },
    { id: 'bempassado', priceDelta: 0 },
  ],
};

const ICE: OptionGroup = {
  id: 'ice',
  required: false,
  choices: [
    { id: 'comgelo', priceDelta: 0 },
    { id: 'semgelo', priceDelta: 0 },
  ],
};

const ADD_BACON: AddOn = { id: 'bacon', price: 6 };
const ADD_CHEESE: AddOn = { id: 'cheese', price: 5 };
const ADD_EGG: AddOn = { id: 'egg', price: 4 };
const ADD_CATUPIRY: AddOn = { id: 'catupiry', price: 7 };
const ADD_BORDA: AddOn = { id: 'borda', price: 9 };
const ADD_FAROFA: AddOn = { id: 'farofa', price: 4 };
const ADD_SCOOP: AddOn = { id: 'scoop', price: 6 };
const ADD_CALDA: AddOn = { id: 'calda', price: 3 };

export const MENU_ITEMS: MenuItem[] = [
  // --- Entradas ---------------------------------------------------------
  { id: 1, slug: 'bruschetta-tomate', category: 'entradas', price: 28.9, image: img('bruschetta'), tags: ['veg'], available: true, rating: 4.7, prepMinutes: 12, options: [], addOns: [ADD_CHEESE], related: [3, 5] },
  { id: 2, slug: 'bolinho-bacalhau', category: 'entradas', price: 36.5, image: img('bacalhau'), tags: [], available: true, rating: 4.8, prepMinutes: 15, options: [], addOns: [], related: [4, 1] },
  { id: 3, slug: 'carpaccio-carne', category: 'entradas', price: 42.0, image: img('carpaccio'), tags: [], available: true, rating: 4.6, prepMinutes: 10, options: [], addOns: [ADD_CHEESE], related: [1, 2] },
  { id: 4, slug: 'tabua-frios', category: 'entradas', price: 58.0, image: img('frios'), tags: [], available: true, rating: 4.9, prepMinutes: 8, options: [], addOns: [], related: [3, 5] },
  { id: 5, slug: 'dadinho-tapioca', category: 'entradas', price: 32.0, image: img('tapioca'), tags: ['veg', 'novo'], available: true, rating: 4.5, prepMinutes: 14, options: [], addOns: [ADD_CATUPIRY], related: [1, 2] },

  // --- Principais -------------------------------------------------------
  { id: 6, slug: 'file-mignon-grelhado', category: 'principais', price: 78.9, image: img('mignon'), tags: [], available: true, rating: 4.9, prepMinutes: 28, options: [MEAT_POINT], addOns: [ADD_BACON, ADD_FAROFA], related: [7, 8] },
  { id: 7, slug: 'salmao-grelhado', category: 'principais', price: 72.0, image: img('salmao'), tags: [], available: true, rating: 4.8, prepMinutes: 24, options: [], addOns: [], related: [6, 8] },
  { id: 8, slug: 'frango-parmegiana', category: 'principais', price: 56.5, image: img('parmegiana'), tags: [], available: true, rating: 4.7, prepMinutes: 26, options: [], addOns: [ADD_CHEESE, ADD_EGG], related: [6, 9] },
  { id: 9, slug: 'picanha-fatiada', category: 'principais', price: 89.0, image: img('picanha'), tags: ['picante'], available: true, rating: 5.0, prepMinutes: 30, options: [MEAT_POINT], addOns: [ADD_BACON, ADD_FAROFA], related: [6, 7] },
  { id: 10, slug: 'risoto-cogumelos', category: 'principais', price: 54.0, image: img('risoto'), tags: ['veg'], available: false, rating: 4.6, prepMinutes: 22, options: [], addOns: [ADD_CHEESE], related: [11, 12] },

  // --- Massas -----------------------------------------------------------
  { id: 11, slug: 'spaghetti-carbonara', category: 'massas', price: 48.0, image: img('carbonara'), tags: [], available: true, rating: 4.8, prepMinutes: 18, options: [PASTA_POINT], addOns: [ADD_BACON, ADD_CHEESE], related: [12, 13] },
  { id: 12, slug: 'lasanha-bolonhesa', category: 'massas', price: 52.0, image: img('lasanha'), tags: [], available: true, rating: 4.7, prepMinutes: 20, options: [], addOns: [ADD_CHEESE], related: [11, 14] },
  { id: 13, slug: 'fettuccine-alfredo', category: 'massas', price: 46.0, image: img('alfredo'), tags: ['veg'], available: true, rating: 4.5, prepMinutes: 17, options: [PASTA_POINT], addOns: [ADD_CHEESE], related: [11, 12] },
  { id: 14, slug: 'nhoque-quatro-queijos', category: 'massas', price: 50.0, image: img('nhoque'), tags: ['veg', 'novo'], available: true, rating: 4.6, prepMinutes: 19, options: [], addOns: [ADD_CATUPIRY], related: [12, 13] },

  // --- Pizzas -----------------------------------------------------------
  { id: 15, slug: 'pizza-margherita', category: 'pizzas', price: 49.0, image: img('margherita'), tags: ['veg'], available: true, rating: 4.8, prepMinutes: 25, options: [PIZZA_SIZE], addOns: [ADD_CATUPIRY, ADD_BORDA], related: [16, 17] },
  { id: 16, slug: 'pizza-calabresa', category: 'pizzas', price: 52.0, image: img('calabresa'), tags: ['picante'], available: true, rating: 4.7, prepMinutes: 25, options: [PIZZA_SIZE], addOns: [ADD_CATUPIRY, ADD_BORDA], related: [15, 18] },
  { id: 17, slug: 'pizza-quatro-queijos', category: 'pizzas', price: 56.0, image: img('quatroqueijos'), tags: ['veg'], available: true, rating: 4.9, prepMinutes: 26, options: [PIZZA_SIZE], addOns: [ADD_BORDA], related: [15, 16] },
  { id: 18, slug: 'pizza-portuguesa', category: 'pizzas', price: 54.0, image: img('portuguesa'), tags: [], available: true, rating: 4.6, prepMinutes: 26, options: [PIZZA_SIZE], addOns: [ADD_CATUPIRY, ADD_BORDA], related: [16, 17] },

  // --- Bebidas ----------------------------------------------------------
  { id: 19, slug: 'suco-laranja', category: 'bebidas', price: 14.0, image: img('suco'), tags: ['veg'], available: true, rating: 4.7, prepMinutes: 5, options: [SIZE_3, ICE], addOns: [], related: [20, 21] },
  { id: 20, slug: 'refrigerante-lata', category: 'bebidas', price: 8.0, image: img('refri'), tags: [], available: true, rating: 4.4, prepMinutes: 2, options: [], addOns: [], related: [19, 22] },
  { id: 21, slug: 'agua-mineral', category: 'bebidas', price: 6.0, image: img('agua'), tags: [], available: true, rating: 4.5, prepMinutes: 1, options: [ICE], addOns: [], related: [19, 20] },
  { id: 22, slug: 'caipirinha', category: 'bebidas', price: 24.0, image: img('caipirinha'), tags: ['novo'], available: true, rating: 4.9, prepMinutes: 6, options: [ICE], addOns: [], related: [19, 20] },

  // --- Sobremesas -------------------------------------------------------
  { id: 23, slug: 'petit-gateau', category: 'sobremesas', price: 32.0, image: img('gateau'), tags: ['veg'], available: true, rating: 5.0, prepMinutes: 14, options: [], addOns: [ADD_SCOOP, ADD_CALDA], related: [24, 5] },
  { id: 24, slug: 'cheesecake-frutas', category: 'sobremesas', price: 28.0, image: img('cheesecake'), tags: ['veg'], available: true, rating: 4.8, prepMinutes: 8, options: [], addOns: [ADD_CALDA], related: [23, 5] },
];

export function getItem(slug: string): MenuItem | undefined {
  return MENU_ITEMS.find((i) => i.slug === slug);
}

export function getItemById(id: number): MenuItem | undefined {
  return MENU_ITEMS.find((i) => i.id === id);
}
