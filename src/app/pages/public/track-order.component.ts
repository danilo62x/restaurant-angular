import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle, setLiteralTitle } from '../../core/page-title';
import { RestaurantService } from '../../core/services/restaurant.service';
import { formatPrice, formatTime } from '../../lib/format';
import { describeLine } from '../../lib/cartLabels';
import type { OrderLine } from '../../data/types';
import { OrderStatusTimelineComponent } from '../../components/restaurant/order-status-timeline.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-track-order-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, OrderStatusTimelineComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (order(); as order) {
        <div class="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div class="surface-card rounded-2xl border p-6 sm:p-8">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-themed pb-5">
              <div>
                <p class="text-sm text-muted">{{ t('track.orderCode') }}</p>
                <h1 class="text-title-sm font-bold text-heading">{{ order.code }}</h1>
              </div>
              <div class="text-right">
                <p class="flex items-center gap-1.5 text-sm font-medium text-brand-600">
                  <app-icon name="clock" [size]="16" /> {{ t('track.eta', { min: order.etaMinutes }) }}
                </p>
                <p class="mt-0.5 text-xs text-muted">{{ time(order.createdAt, lang) }}</p>
              </div>
            </div>

            <div class="grid gap-8 pt-6 lg:grid-cols-2">
              <div>
                <h2 class="mb-5 text-base font-semibold text-heading">{{ t('track.statusTitle') }}</h2>
                <app-order-status-timeline [status]="order.status" [type]="order.type" />
              </div>

              <div>
                <h2 class="mb-4 text-base font-semibold text-heading">{{ t('track.itemsTitle') }}</h2>
                <ul class="space-y-3">
                  @for (line of order.lines; track $index) {
                    <li class="flex justify-between gap-3 text-sm">
                      <div>
                        <span class="font-medium text-heading">{{ line.qty }}× {{ t('menu.items.' + line.nameKey + '.name') }}</span>
                        @if (config(line)) { <span class="block text-xs text-muted">{{ config(line) }}</span> }
                        @if (line.note) { <span class="block text-xs italic text-muted">“{{ line.note }}”</span> }
                      </div>
                      <span class="font-medium text-heading">{{ price(line.unitPrice * line.qty, lang) }}</span>
                    </li>
                  }
                </ul>

                <dl class="mt-5 space-y-2 border-t border-themed pt-4 text-sm">
                  <div class="flex justify-between"><dt class="text-muted">{{ t('cart.subtotal') }}</dt><dd class="text-heading">{{ price(order.subtotal, lang) }}</dd></div>
                  @if (order.discount > 0) {
                    <div class="flex justify-between text-success-600"><dt>{{ t('cart.discount') }}</dt><dd>- {{ price(order.discount, lang) }}</dd></div>
                  }
                  <div class="flex justify-between"><dt class="text-muted">{{ t('cart.deliveryFee') }}</dt><dd class="text-heading">{{ order.deliveryFee === 0 ? t('cart.free') : price(order.deliveryFee, lang) }}</dd></div>
                  <div class="flex justify-between border-t border-themed pt-2 text-base"><dt class="font-semibold text-heading">{{ t('cart.total') }}</dt><dd class="font-bold text-heading">{{ price(order.total, lang) }}</dd></div>
                </dl>

                <div class="mt-5 space-y-1.5 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-900/40">
                  <p class="flex items-center gap-2 text-muted"><app-icon [name]="order.type === 'delivery' ? 'bike' : 'shopping-bag'" [size]="15" /> {{ t('orderType.' + order.type) }}</p>
                  @if (order.address) {
                    <p class="flex items-center gap-2 text-muted"><app-icon name="map-pin" [size]="15" /> {{ order.address }}</p>
                  }
                  <p class="flex items-center gap-2 text-muted"><app-icon name="credit-card" [size]="15" /> {{ t('payment.' + order.paymentMethod) }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 text-center">
            <a routerLink="/cardapio" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('track.orderMore') }}</a>
          </div>
        </div>
      } @else {
        <div class="mx-auto max-w-3xl px-4 py-20">
          <app-empty-state icon="search" [title]="t('track.notFound')" [description]="t('track.notFoundDesc')">
            <a routerLink="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('nav.menu') }}
            </a>
          </app-empty-state>
        </div>
      }
    </ng-container>
  `,
})
export class TrackOrderPageComponent {
  private restaurant = inject(RestaurantService);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  private code_ = signal<string | undefined>(undefined);
  @Input() set code(v: string) {
    this.code_.set(v);
    setLiteralTitle(v ? `${this.transloco.translate('track.title')} ${v}` : this.transloco.translate('track.title'));
  }

  readonly order = computed(() => this.restaurant.orders().find((o) => o.code === this.code_()));

  constructor() {
    usePageTitle('track.title');
  }

  config(line: OrderLine) {
    return describeLine((k, p) => this.transloco.translate(k, p), line);
  }

  time(iso: string, lang: string) {
    return formatTime(iso, lang);
  }

  price(value: number, lang: string) {
    return formatPrice(value, lang);
  }
}
