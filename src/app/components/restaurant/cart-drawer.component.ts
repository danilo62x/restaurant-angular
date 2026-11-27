import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { CartService } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { formatPrice } from '../../lib/format';
import { describeConfig } from '../../lib/cartLabels';
import type { CartItem } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';
import { QuantityStepperComponent } from '../ui/quantity-stepper.component';
import { EmptyStateComponent } from '../ui/empty-state.component';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, QuantityStepperComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="'fixed inset-0 z-[60] ' + (ui.cartDrawerOpen() ? '' : 'pointer-events-none')"
      [attr.aria-hidden]="!ui.cartDrawerOpen()"
      *transloco="let t"
    >
      <div
        [class]="
          'absolute inset-0 bg-gray-900/40 transition-opacity ' + (ui.cartDrawerOpen() ? 'opacity-100' : 'opacity-0')
        "
        (click)="ui.closeCartDrawer()"
      ></div>
      <aside
        [class]="
          'surface-card absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l shadow-theme-xl transition-transform duration-300 ' +
          (ui.cartDrawerOpen() ? 'translate-x-0' : 'translate-x-full')
        "
        role="dialog"
        [attr.aria-label]="t('cart.drawerTitle')"
      >
        <div class="flex items-center justify-between border-b border-themed px-5 py-4">
          <h2 class="flex items-center gap-2 text-lg font-semibold text-heading">
            <app-icon name="cart" [size]="20" />
            {{ t('cart.drawerTitle') }}
          </h2>
          <button
            type="button"
            (click)="ui.closeCartDrawer()"
            class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading"
            [attr.aria-label]="t('common.close')"
          >
            <app-icon name="x" [size]="20" />
          </button>
        </div>

        @if (cart.items().length === 0) {
          <div class="flex flex-1 items-center justify-center">
            <app-empty-state icon="cart" [title]="t('cart.empty')" [description]="t('cart.emptyDesc')">
              <a
                routerLink="/cardapio"
                (click)="ui.closeCartDrawer()"
                class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                {{ t('cart.browseMenu') }}
              </a>
            </app-empty-state>
          </div>
        } @else {
          <div class="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            @for (item of cart.items(); track item.id) {
              <div class="flex gap-3">
                <a [routerLink]="['/item', item.slug]" (click)="ui.closeCartDrawer()" class="shrink-0">
                  <img
                    [src]="item.image"
                    [alt]="t('menu.items.' + item.nameKey + '.name')"
                    class="h-20 w-20 rounded-xl border border-themed object-cover"
                  />
                </a>
                <div class="flex flex-1 flex-col">
                  <div class="flex justify-between gap-2">
                    <a
                      [routerLink]="['/item', item.slug]"
                      (click)="ui.closeCartDrawer()"
                      class="line-clamp-1 text-sm font-medium text-heading hover:text-brand-600"
                    >
                      {{ t('menu.items.' + item.nameKey + '.name') }}
                    </a>
                    <button
                      type="button"
                      (click)="cart.removeItem(item.id)"
                      class="text-gray-400 hover:text-error-500"
                      [attr.aria-label]="t('common.delete')"
                    >
                      <app-icon name="trash" [size]="16" />
                    </button>
                  </div>
                  @if (config(item)) { <p class="mt-0.5 line-clamp-1 text-xs text-muted">{{ config(item) }}</p> }
                  @if (item.note) { <p class="text-xs italic text-muted">“{{ item.note }}”</p> }
                  <div class="mt-auto flex items-center justify-between pt-2">
                    <app-quantity-stepper
                      [value]="item.qty"
                      (changed)="cart.setQty(item.id, $event)"
                      [min]="1"
                      [max]="20"
                      size="sm"
                    />
                    <span class="text-sm font-semibold text-heading">{{ price(item.unitPrice * item.qty, lang) }}</span>
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="border-t border-themed px-5 py-4">
            <div class="mb-4 flex items-center justify-between">
              <span class="text-sm text-muted">{{ t('cart.subtotal') }}</span>
              <span class="text-lg font-bold text-heading">{{ price(cart.subtotal(), lang) }}</span>
            </div>
            <div class="flex flex-col gap-2">
              <a
                routerLink="/carrinho"
                (click)="ui.closeCartDrawer()"
                class="flex h-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                {{ t('cart.viewCart') }}
              </a>
              <a
                routerLink="/checkout"
                (click)="ui.closeCartDrawer()"
                class="flex h-11 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {{ t('cart.checkout') }}
              </a>
            </div>
          </div>
        }
      </aside>
    </div>
  `,
})
export class CartDrawerComponent {
  cart = inject(CartService);
  ui = inject(UiService);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  config(item: CartItem) {
    return describeConfig((k, p) => this.transloco.translate(k, p), item.options, item.addOns);
  }

  price(value: number, lang: string) {
    return formatPrice(value, lang);
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.ui.cartDrawerOpen()) this.ui.closeCartDrawer();
  }
}
