import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { OrderStatus } from '../../data/types';
import { STATUS_META } from '../../data/orders';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      [class]="'inline-flex items-center gap-1.5 rounded-full font-medium ' + pad()"
      [style.backgroundColor]="meta().color + '1a'"
      [style.color]="meta().color"
    >
      <app-icon [name]="meta().icon" [size]="_size() === 'sm' ? 12 : 14" [strokeWidth]="2.2" />
      {{ t('orderStatus.' + status) }}
    </span>
  `,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: OrderStatus;
  @Input() set size(v: 'sm' | 'md') {
    this._size.set(v);
  }
  _size = signal<'sm' | 'md'>('md');

  readonly meta = computed(() => STATUS_META[this.status]);
  readonly pad = computed(() => (this._size() === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'));
}
