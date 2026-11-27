import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Order, OrderLine } from '../../data/types';
import { nextStatus } from '../../data/orders';
import { formatPrice, formatTime } from '../../lib/format';
import { describeLine } from '../../lib/cartLabels';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';

@Component({
  selector: 'app-order-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-xl border p-4 shadow-theme-xs" *transloco="let t">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-sm font-bold text-heading">{{ order.code }}</span>
          <span class="flex items-center gap-1 text-xs text-muted">
            <app-icon [name]="order.type === 'delivery' ? 'bike' : 'shopping-bag'" [size]="13" />
            {{ t('orderType.' + order.type) }}
          </span>
        </div>
        <span class="text-xs text-muted">{{ time(lang) }}</span>
      </div>

      <p class="mt-1 text-xs text-muted">{{ order.customer }}</p>

      <ul class="mt-3 space-y-1.5">
        @for (line of order.lines; track $index) {
          <li class="text-sm text-body">
            <span class="font-medium text-heading">{{ line.qty }}×</span> {{ t('menu.items.' + line.nameKey + '.name') }}
            @if (config(line)) { <span class="block pl-5 text-xs text-muted">{{ config(line) }}</span> }
            @if (line.note) { <span class="block pl-5 text-xs italic text-muted">“{{ line.note }}”</span> }
          </li>
        }
      </ul>

      <div class="mt-3 flex items-center justify-between border-t border-themed pt-3">
        <app-status-pill [status]="order.status" size="sm" />
        <span class="text-sm font-bold text-heading">{{ total(lang) }}</span>
      </div>

      @if (next()) {
        <button
          type="button"
          (click)="advance.emit(order.code)"
          class="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ t('kds.advanceTo', { status: t('orderStatus.' + next()) }) }}
          <app-icon name="arrow-right" [size]="15" />
        </button>
      }
    </div>
  `,
})
export class OrderCardComponent {
  @Input({ required: true }) order!: Order;
  @Output() advance = new EventEmitter<string>();

  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  next() {
    return nextStatus(this.order.status, this.order.type);
  }

  config(line: OrderLine) {
    return describeLine((k, p) => this.transloco.translate(k, p), line);
  }

  time(lang: string) {
    return formatTime(this.order.createdAt, lang);
  }

  total(lang: string) {
    return formatPrice(this.order.total, lang);
  }
}
