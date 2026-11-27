import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { MenuItem } from '../../data/types';
import { CartService } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { formatPrice } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

const TAG_STYLE: Record<string, { icon: string; cls: string }> = {
  veg: { icon: 'leaf', cls: 'bg-success-500' },
  picante: { icon: 'flame', cls: 'bg-error-500' },
  novo: { icon: 'sparkles', cls: 'bg-brand-500' },
};

@Component({
  selector: 'app-menu-item-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
      *transloco="let t"
    >
      <a
        [routerLink]="['/item', item.slug]"
        class="relative block aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800"
      >
        <img
          [src]="item.image"
          [alt]="t('menu.items.' + item.slug + '.name')"
          loading="lazy"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div class="absolute left-3 top-3 flex flex-col gap-1.5">
          @for (tag of item.tags; track tag) {
            <span
              [class]="
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ' +
                tagStyle(tag).cls
              "
            >
              <app-icon [name]="tagStyle(tag).icon" [size]="11" [strokeWidth]="2.4" />
              {{ t('tags.' + tag) }}
            </span>
          }
        </div>
        @if (!item.available) {
          <div class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60">
            <span class="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
              {{ t('menu.unavailable') }}
            </span>
          </div>
        }
      </a>

      <div class="flex flex-1 flex-col p-4">
        <div class="flex items-start justify-between gap-2">
          <a [routerLink]="['/item', item.slug]" class="text-sm font-semibold text-heading hover:text-brand-600">
            {{ t('menu.items.' + item.slug + '.name') }}
          </a>
          <span class="flex items-center gap-1 text-xs font-medium text-warning-500">
            <app-icon name="star" [size]="13" class="fill-current" /> {{ item.rating.toFixed(1) }}
          </span>
        </div>
        <p class="mt-1 line-clamp-2 text-xs text-muted">{{ t('menu.items.' + item.slug + '.desc') }}</p>

        <div class="mt-auto flex items-center justify-between pt-4">
          <div>
            @if (needsConfig()) { <span class="block text-[11px] text-muted">{{ t('menu.from') }}</span> }
            <span class="text-base font-bold text-heading">{{ price(lang) }}</span>
          </div>
          <button
            type="button"
            (click)="handleAdd()"
            [disabled]="!item.available"
            class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            <app-icon [name]="needsConfig() ? 'plus' : 'cart'" [size]="16" />
            {{ needsConfig() ? t('menu.choose') : t('menu.add') }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class MenuItemCardComponent {
  @Input({ required: true }) item!: MenuItem;
  /** Emitted when the item needs configuration (options/add-ons). */
  @Output() configure = new EventEmitter<MenuItem>();

  private cart = inject(CartService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  needsConfig() {
    return this.item.options.length > 0 || this.item.addOns.length > 0;
  }

  tagStyle(tag: string) {
    return TAG_STYLE[tag];
  }

  price(lang: string) {
    return formatPrice(this.item.price, lang);
  }

  handleAdd() {
    if (!this.item.available) return;
    if (this.needsConfig()) {
      this.configure.emit(this.item);
      return;
    }
    this.cart.addConfigured({ item: this.item, options: {}, addOns: [], note: '', qty: 1 });
    this.ui.notifySuccess(this.transloco.translate('menu.added', { name: this.transloco.translate(`menu.items.${this.item.slug}.name`) }));
    this.ui.openCartDrawer();
  }
}
