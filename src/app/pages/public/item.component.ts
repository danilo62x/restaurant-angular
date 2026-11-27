import { ChangeDetectionStrategy, Component, Input, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle, setLiteralTitle } from '../../core/page-title';
import { RestaurantService } from '../../core/services/restaurant.service';
import { CartService, computeUnitPrice } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { relatedItems } from '../../data/query';
import { getItem } from '../../data/menu';
import { formatPrice } from '../../lib/format';
import type { MenuItem } from '../../data/types';
import { BreadcrumbComponent } from '../../components/ui/breadcrumb.component';
import { QuantityStepperComponent } from '../../components/ui/quantity-stepper.component';
import { MenuItemCardComponent } from '../../components/restaurant/menu-item-card.component';
import { ItemModalComponent } from '../../components/restaurant/item-modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-item-page',
  standalone: true,
  imports: [
    RouterLink, TranslocoModule, BreadcrumbComponent, QuantityStepperComponent,
    MenuItemCardComponent, ItemModalComponent, EmptyStateComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (item(); as it) {
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <app-breadcrumb
            [items]="[
              { label: t('nav.home'), href: '/' },
              { label: t('nav.menu'), href: '/cardapio' },
              { label: t('menu.items.' + it.slug + '.name') }
            ]"
          />

          <div class="mt-6 grid gap-8 lg:grid-cols-2">
            <div class="relative overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-800">
              <img [src]="it.image" [alt]="t('menu.items.' + it.slug + '.name')" class="aspect-[4/3] w-full object-cover" />
              <div class="absolute left-4 top-4 flex gap-1.5">
                @for (tag of it.tags; track tag) {
                  <span class="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-dark/90 dark:text-gray-200">
                    {{ t('tags.' + tag) }}
                  </span>
                }
              </div>
            </div>

            <div>
              <h1 class="text-title-sm font-bold text-heading">{{ t('menu.items.' + it.slug + '.name') }}</h1>
              <div class="mt-2 flex items-center gap-4 text-sm text-muted">
                <span class="flex items-center gap-1 text-warning-500">
                  <app-icon name="star" [size]="15" class="fill-current" /> {{ it.rating.toFixed(1) }}
                </span>
                <span class="flex items-center gap-1"><app-icon name="clock" [size]="15" /> {{ it.prepMinutes }} min</span>
              </div>
              <p class="mt-4 text-sm text-body">{{ t('menu.items.' + it.slug + '.desc') }}</p>
              <p class="mt-4 text-2xl font-bold text-heading">{{ price(it.price, lang) }}</p>

              @for (group of it.options; track group.id) {
                <div class="mt-6">
                  <div class="mb-2 flex items-center justify-between">
                    <p class="text-sm font-semibold text-heading">{{ t('menu.options.' + group.id) }}</p>
                    @if (group.required) {
                      <span class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                        {{ t('menu.required') }}
                      </span>
                    }
                  </div>
                  <div class="grid gap-2 sm:grid-cols-3">
                    @for (c of group.choices; track c.id) {
                      @let checked = options()[group.id] === c.id;
                      <button
                        type="button"
                        (click)="setOption(group.id, c.id)"
                        [class]="
                          'rounded-lg border px-3 py-2 text-sm transition ' +
                          (checked
                            ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                            : 'border-themed text-body')
                        "
                      >
                        {{ t('menu.choices.' + c.id) }}
                        @if (c.priceDelta > 0) {
                          <span class="block text-xs text-muted">+ {{ price(c.priceDelta, lang) }}</span>
                        }
                      </button>
                    }
                  </div>
                </div>
              }

              @if (it.addOns.length > 0) {
                <div class="mt-6">
                  <p class="mb-2 text-sm font-semibold text-heading">{{ t('menu.addOnsTitle') }}</p>
                  <div class="space-y-2">
                    @for (a of it.addOns; track a.id) {
                      @let checked = addOns().includes(a.id);
                      <label
                        [class]="
                          'flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ' +
                          (checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed')
                        "
                      >
                        <span class="flex items-center gap-2 text-body">
                          <input type="checkbox" [checked]="checked" (change)="toggleAddOn(a.id)" class="h-4 w-4 rounded accent-brand-500" />
                          {{ t('menu.addons.' + a.id) }}
                        </span>
                        <span class="text-xs font-medium text-muted">+ {{ price(a.price, lang) }}</span>
                      </label>
                    }
                  </div>
                </div>
              }

              <div class="mt-6">
                <label for="note" class="mb-1.5 block text-sm font-semibold text-heading">{{ t('menu.note') }}</label>
                <textarea
                  id="note"
                  rows="2"
                  [value]="note()"
                  (input)="note.set($any($event.target).value)"
                  [placeholder]="t('menu.notePlaceholder')"
                  class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
                ></textarea>
              </div>

              <div class="mt-6 flex items-center gap-3">
                <app-quantity-stepper [value]="qty()" (changed)="qty.set($event)" [min]="1" [max]="20" />
                <button
                  type="button"
                  (click)="handleAdd(it)"
                  [disabled]="!it.available"
                  class="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                >
                  <app-icon name="cart" [size]="18" />
                  {{ it.available ? t('menu.addForPrice', { price: price(unitPrice() * qty(), lang) }) : t('menu.unavailable') }}
                </button>
              </div>
            </div>
          </div>

          @if (related().length > 0) {
            <section class="mt-14">
              <h2 class="mb-5 text-lg font-bold text-heading">{{ t('menu.related') }}</h2>
              <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                @for (r of related(); track r.id) {
                  <app-menu-item-card [item]="r" (configure)="configureRelated($event)" />
                }
              </div>
            </section>
          }

          <app-item-modal [item]="configItem()" [open]="modalOpen()" (closed)="modalOpen.set(false)" />
        </div>
      } @else {
        <div class="mx-auto max-w-3xl px-4 py-20">
          <app-empty-state icon="search" [title]="t('menu.notFound')">
            <a routerLink="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('nav.menu') }}
            </a>
          </app-empty-state>
        </div>
      }
    </ng-container>
  `,
})
export class ItemPageComponent {
  private restaurant = inject(RestaurantService);
  private cart = inject(CartService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  private slug_ = signal<string | undefined>(undefined);
  @Input() set slug(v: string) {
    this.slug_.set(v);
  }

  readonly item = computed<MenuItem | undefined>(() => {
    const s = this.slug_();
    if (!s) return undefined;
    return this.restaurant.items().find((i) => i.slug === s) ?? getItem(s);
  });

  readonly options = signal<Record<string, string>>({});
  readonly addOns = signal<string[]>([]);
  readonly note = signal('');
  readonly qty = signal(1);

  readonly configItem = signal<MenuItem | null>(null);
  readonly modalOpen = signal(false);

  readonly related = computed(() => {
    const it = this.item();
    return it ? relatedItems(it, this.restaurant.items(), 3) : [];
  });

  readonly unitPrice = computed(() => {
    const it = this.item();
    return it ? computeUnitPrice(it, this.options(), this.addOns()) : 0;
  });

  constructor() {
    usePageTitle('menu.title');
    // Reset configuration + page title whenever the active item changes.
    effect(() => {
      const it = this.item();
      if (!it) return;
      const init: Record<string, string> = {};
      for (const g of it.options) if (g.required && g.choices[0]) init[g.id] = g.choices[0].id;
      this.options.set(init);
      this.addOns.set([]);
      this.note.set('');
      this.qty.set(1);
      setLiteralTitle(this.transloco.translate(`menu.items.${it.slug}.name`));
    });
  }

  setOption(groupId: string, choiceId: string) {
    this.options.update((o) => ({ ...o, [groupId]: choiceId }));
  }

  toggleAddOn(id: string) {
    this.addOns.update((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  price(value: number, lang: string) {
    return formatPrice(value, lang);
  }

  handleAdd(it: MenuItem) {
    this.cart.addConfigured({ item: it, options: this.options(), addOns: this.addOns(), note: this.note().trim(), qty: this.qty() });
    this.ui.notifySuccess(
      this.transloco.translate('menu.added', { name: this.transloco.translate(`menu.items.${it.slug}.name`) })
    );
    this.ui.openCartDrawer();
  }

  configureRelated(item: MenuItem) {
    this.configItem.set(item);
    this.modalOpen.set(true);
  }
}
