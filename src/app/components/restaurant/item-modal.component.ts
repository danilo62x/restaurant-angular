import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { MenuItem } from '../../data/types';
import { CartService, computeUnitPrice } from '../../core/services/cart.service';
import { UiService } from '../../core/services/ui.service';
import { formatPrice } from '../../lib/format';
import { ModalComponent } from '../ui/modal.component';
import { QuantityStepperComponent } from '../ui/quantity-stepper.component';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-item-modal',
  standalone: true,
  imports: [TranslocoModule, ModalComponent, QuantityStepperComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (item) {
      <app-modal
        [open]="open"
        (closed)="closed.emit()"
        size="lg"
        [title]="transloco.translate('menu.items.' + item.slug + '.name')"
      >
        <ng-container *transloco="let t">
          <div class="grid gap-5 sm:grid-cols-[180px_1fr]">
            <img
              [src]="item.image"
              [alt]="t('menu.items.' + item.slug + '.name')"
              class="h-40 w-full rounded-xl border border-themed object-cover sm:h-44"
            />
            <div>
              <p class="text-sm text-muted">{{ t('menu.items.' + item.slug + '.desc') }}</p>

              @for (group of item.options; track group.id) {
                <div class="mt-4">
                  <div class="mb-2 flex items-center justify-between">
                    <p class="text-sm font-semibold text-heading">{{ t('menu.options.' + group.id) }}</p>
                    @if (group.required) {
                      <span class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                        {{ t('menu.required') }}
                      </span>
                    }
                  </div>
                  <div class="space-y-2">
                    @for (c of group.choices; track c.id) {
                      @let checked = options()[group.id] === c.id;
                      <label
                        [class]="
                          'flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ' +
                          (checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed')
                        "
                      >
                        <span class="flex items-center gap-2 text-body">
                          <input
                            type="radio"
                            [name]="group.id"
                            [checked]="checked"
                            (change)="setOption(group.id, c.id)"
                            class="h-4 w-4 accent-brand-500"
                          />
                          {{ t('menu.choices.' + c.id) }}
                        </span>
                        @if (c.priceDelta > 0) {
                          <span class="text-xs font-medium text-muted">+ {{ price(c.priceDelta, lang) }}</span>
                        }
                      </label>
                    }
                  </div>
                </div>
              }

              @if (item.addOns.length > 0) {
                <div class="mt-4">
                  <p class="mb-2 text-sm font-semibold text-heading">{{ t('menu.addOnsTitle') }}</p>
                  <div class="space-y-2">
                    @for (a of item.addOns; track a.id) {
                      @let checked = addOns().includes(a.id);
                      <label
                        [class]="
                          'flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ' +
                          (checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed')
                        "
                      >
                        <span class="flex items-center gap-2 text-body">
                          <input
                            type="checkbox"
                            [checked]="checked"
                            (change)="toggleAddOn(a.id)"
                            class="h-4 w-4 rounded accent-brand-500"
                          />
                          {{ t('menu.addons.' + a.id) }}
                        </span>
                        <span class="text-xs font-medium text-muted">+ {{ price(a.price, lang) }}</span>
                      </label>
                    }
                  </div>
                </div>
              }

              <div class="mt-4">
                <label class="mb-1.5 block text-sm font-semibold text-heading" for="item-note">
                  {{ t('menu.note') }}
                </label>
                <textarea
                  id="item-note"
                  rows="2"
                  [value]="note()"
                  (input)="note.set($any($event.target).value)"
                  [placeholder]="t('menu.notePlaceholder')"
                  class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
                ></textarea>
              </div>
            </div>
          </div>

          <div class="mt-5 flex items-center justify-between gap-3 border-t border-themed pt-4">
            <app-quantity-stepper [value]="qty()" (changed)="qty.set($event)" [min]="1" [max]="20" />
            <button
              type="button"
              (click)="handleAdd()"
              class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex-none"
            >
              <app-icon name="cart" [size]="16" />
              {{ t('menu.addForPrice', { price: price(unitPrice() * qty(), lang) }) }}
            </button>
          </div>
        </ng-container>
      </app-modal>
    }
  `,
})
export class ItemModalComponent {
  @Input() set item(v: MenuItem | null) {
    this._item = v;
    if (v) this.reset(v);
  }
  get item() {
    return this._item;
  }
  private _item: MenuItem | null = null;

  @Input() set open(v: boolean) {
    if (v && this._item) this.reset(this._item);
    this._open = v;
  }
  get open() {
    return this._open;
  }
  private _open = false;

  @Output() closed = new EventEmitter<void>();

  private cart = inject(CartService);
  private ui = inject(UiService);
  transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly options = signal<Record<string, string>>({});
  readonly addOns = signal<string[]>([]);
  readonly note = signal('');
  readonly qty = signal(1);

  readonly unitPrice = computed(() =>
    this._item ? computeUnitPrice(this._item, this.options(), this.addOns()) : 0
  );

  private reset(item: MenuItem) {
    const out: Record<string, string> = {};
    for (const g of item.options) {
      if (g.required && g.choices[0]) out[g.id] = g.choices[0].id;
    }
    this.options.set(out);
    this.addOns.set([]);
    this.note.set('');
    this.qty.set(1);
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

  handleAdd() {
    if (!this._item) return;
    this.cart.addConfigured({
      item: this._item,
      options: this.options(),
      addOns: this.addOns(),
      note: this.note().trim(),
      qty: this.qty(),
    });
    this.ui.notifySuccess(
      this.transloco.translate('menu.added', { name: this.transloco.translate(`menu.items.${this._item.slug}.name`) })
    );
    this.closed.emit();
    this.ui.openCartDrawer();
  }
}
