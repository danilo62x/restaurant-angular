import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { OrderStatus, OrderType } from '../../data/types';
import { ORDER_FLOW, STATUS_META } from '../../data/orders';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-order-status-timeline',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="relative space-y-6" *transloco="let t">
      @for (s of flow(); track s; let i = $index) {
        @let done = i < currentIdx();
        @let active = i === currentIdx();
        @let reached = done || active;
        @let isLast = i === flow().length - 1;
        <li class="relative flex gap-4">
          @if (!isLast) {
            <span
              [class]="
                'absolute left-[19px] top-10 h-[calc(100%-8px)] w-0.5 ' +
                (done ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700')
              "
            ></span>
          }
          <span
            [class]="
              'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ' +
              (reached
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-gray-300 bg-card-bg text-gray-400 dark:border-gray-700') +
              (active ? ' ring-4 ring-brand-500/20' : '')
            "
          >
            <app-icon [name]="done ? 'check' : meta(s).icon" [size]="18" [strokeWidth]="2.2" />
          </span>
          <div class="pt-1.5">
            <p [class]="'text-sm font-semibold ' + (reached ? 'text-heading' : 'text-muted')">
              {{ t('orderStatus.' + s) }}
            </p>
            <p class="text-xs text-muted">{{ t('orderStatusDesc.' + s) }}</p>
          </div>
        </li>
      }
    </ol>
  `,
})
export class OrderStatusTimelineComponent {
  @Input({ required: true }) set status(v: OrderStatus) {
    this._status.set(v);
  }
  private _status = signal<OrderStatus>('received');

  @Input({ required: true }) set type(v: OrderType) {
    this._type.set(v);
  }
  private _type = signal<OrderType>('delivery');

  readonly flow = computed(() =>
    this._type() === 'pickup' ? ORDER_FLOW.filter((s) => s !== 'on_the_way') : ORDER_FLOW
  );
  readonly currentIdx = computed(() => this.flow().indexOf(this._status()));

  meta(s: OrderStatus) {
    return STATUS_META[s];
  }
}
