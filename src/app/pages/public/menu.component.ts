import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { RestaurantService } from '../../core/services/restaurant.service';
import { filterMenu } from '../../data/query';
import type { CategoryId, MenuItem } from '../../data/types';
import { CategoryTabsComponent } from '../../components/restaurant/category-tabs.component';
import { MenuItemCardComponent } from '../../components/restaurant/menu-item-card.component';
import { ItemModalComponent } from '../../components/restaurant/item-modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-menu-page',
  standalone: true,
  imports: [TranslocoModule, CategoryTabsComponent, MenuItemCardComponent, ItemModalComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-6">
        <h1 class="text-title-sm font-bold text-heading">{{ t('menu.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('menu.subtitle') }}</p>
      </div>

      <!-- Search + filters -->
      <div class="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
            <app-icon name="search" [size]="18" />
          </span>
          <input
            type="search"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            [placeholder]="t('menu.searchPlaceholder')"
            class="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
          />
        </div>
        <div class="flex items-center gap-3">
          <button
            type="button"
            (click)="vegOnly.set(!vegOnly())"
            [class]="
              'flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ' +
              (vegOnly() ? 'border-success-500 bg-success-50 text-success-700 dark:bg-success-500/15' : 'border-themed text-body')
            "
          >
            <app-icon name="leaf" [size]="16" /> {{ t('tags.veg') }}
          </button>
          <label class="flex items-center gap-2 text-sm text-muted">
            <span class="hidden sm:block">{{ t('menu.maxPrice') }}</span>
            <input
              type="range"
              [min]="20"
              [max]="120"
              [step]="10"
              [value]="maxPrice()"
              (input)="maxPrice.set(+$any($event.target).value)"
              class="w-28"
            />
            <span class="w-16 text-right font-medium text-heading">{{ maxPriceLabel(lang) }}</span>
          </label>
        </div>
      </div>

      <app-category-tabs [value]="category()" (changed)="changeCategory($event)" />

      <div class="mt-6">
        @if (filtered().length === 0) {
          <app-empty-state icon="search" [title]="t('menu.noResults')" [description]="t('menu.noResultsDesc')" />
        } @else {
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            @for (item of filtered(); track item.id) {
              <app-menu-item-card [item]="item" (configure)="configure($event)" />
            }
          </div>
        }
      </div>

      <app-item-modal [item]="configItem()" [open]="modalOpen()" (closed)="modalOpen.set(false)" />
    </div>
  `,
})
export class MenuPageComponent {
  private restaurant = inject(RestaurantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly category = signal<CategoryId | 'all'>(
    (this.route.snapshot.queryParamMap.get('cat') as CategoryId) || 'all'
  );
  readonly query = signal('');
  readonly vegOnly = signal(false);
  readonly maxPrice = signal(120);

  readonly configItem = signal<MenuItem | null>(null);
  readonly modalOpen = signal(false);

  // Localized name map (recomputed on lang change via Transloco signal).
  private names = computed(() => {
    const lang = this.transloco.getActiveLang();
    void lang;
    const m: Record<string, string> = {};
    for (const it of this.restaurant.items()) m[it.slug] = this.transloco.translate(`menu.items.${it.slug}.name`);
    return m;
  });

  readonly filtered = computed(() =>
    filterMenu(
      this.restaurant.items(),
      { category: this.category(), query: this.query(), veg: this.vegOnly(), maxPrice: this.maxPrice() },
      this.names()
    )
  );

  constructor() {
    usePageTitle('nav.menu');
  }

  maxPriceLabel(lang: string) {
    const currency = lang === 'pt-BR' ? 'BRL' : lang === 'en' ? 'USD' : 'EUR';
    return new Intl.NumberFormat(lang, { style: 'currency', currency, maximumFractionDigits: 0 }).format(this.maxPrice());
  }

  configure(item: MenuItem) {
    this.configItem.set(item);
    this.modalOpen.set(true);
  }

  changeCategory(c: CategoryId | 'all') {
    this.category.set(c);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { cat: c === 'all' ? null : c },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
