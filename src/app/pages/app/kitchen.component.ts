import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { RestaurantService } from '../../core/services/restaurant.service';
import { UiService } from '../../core/services/ui.service';
import { ordersByStatus } from '../../data/query';
import { STATUS_META } from '../../data/orders';
import type { OrderStatus, OrderType } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { OrderCardComponent } from '../../components/restaurant/order-card.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const COLUMNS: OrderStatus[] = ['received', 'preparing', 'ready', 'on_the_way', 'delivered'];

@Component({
  selector: 'app-kitchen-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, OrderCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('kds.title')" [subtitle]="t('kds.subtitle')" [hasAction]="true">
        <div class="flex gap-1 rounded-lg border border-themed p-1">
          @for (f of filters; track f) {
            <button
              type="button"
              (click)="typeFilter.set(f)"
              [class]="
                'rounded-md px-3 py-1.5 text-sm font-medium transition ' +
                (typeFilter() === f ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800')
              "
            >
              {{ f === 'all' ? t('kds.allTypes') : t('orderType.' + f) }}
            </button>
          }
        </div>
      </app-page-header>

      <div class="flex gap-4 overflow-x-auto pb-4">
        @for (status of columns; track status) {
          @let list = grouped()[status];
          @let meta = statusMeta(status);
          <div class="flex w-80 shrink-0 flex-col rounded-2xl border border-themed bg-card-bg surface-card p-3">
            <div class="mb-3 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg" [style.backgroundColor]="meta.color + '1a'" [style.color]="meta.color">
                  <app-icon [name]="meta.icon" [size]="15" />
                </span>
                <span class="text-sm font-semibold text-heading">{{ t('orderStatus.' + status) }}</span>
              </div>
              <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">{{ list.length }}</span>
            </div>

            <div class="flex flex-1 flex-col gap-3 overflow-y-auto no-scrollbar" style="min-height: 80px">
              @for (order of list; track order.code) {
                <app-order-card [order]="order" (advance)="handleAdvance($event)" />
              }
              @if (list.length === 0) {
                <div class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-xs text-muted">
                  {{ t('kds.emptyColumn') }}
                </div>
              }
            </div>
          </div>
        }
      </div>
    </ng-container>
  `,
})
export class KitchenPageComponent {
  private restaurant = inject(RestaurantService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly columns = COLUMNS;
  readonly filters: (OrderType | 'all')[] = ['all', 'delivery', 'pickup'];
  readonly typeFilter = signal<OrderType | 'all'>('all');

  readonly grouped = computed(() => {
    const orders = this.restaurant.orders();
    const filtered = this.typeFilter() === 'all' ? orders : orders.filter((o) => o.type === this.typeFilter());
    return ordersByStatus(filtered);
  });

  constructor() {
    usePageTitle('kds.title');
  }

  statusMeta(status: OrderStatus) {
    return STATUS_META[status];
  }

  handleAdvance(code: string) {
    const order = this.restaurant.orders().find((o) => o.code === code);
    this.restaurant.advanceOrderStatus(code);
    if (order) this.ui.notifySuccess(this.transloco.translate('kds.advanced', { code }));
  }
}
