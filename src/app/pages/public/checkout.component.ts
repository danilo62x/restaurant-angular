import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { CartService } from '../../core/services/cart.service';
import { RestaurantService } from '../../core/services/restaurant.service';
import { UiService } from '../../core/services/ui.service';
import { formatPrice } from '../../lib/format';
import type { PaymentMethod } from '../../data/types';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const PAYMENTS: { id: PaymentMethod; icon: string }[] = [
  { id: 'pix', icon: 'zap' },
  { id: 'card', icon: 'credit-card' },
  { id: 'cash', icon: 'dollar' },
];

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, TranslocoModule, FormFieldComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (cart.items().length === 0) {
        <div class="mx-auto max-w-3xl px-4 py-20">
          <app-empty-state icon="cart" [title]="t('cart.empty')" [description]="t('cart.emptyDesc')">
            <a routerLink="/cardapio" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('cart.browseMenu') }}
            </a>
          </app-empty-state>
        </div>
      } @else {
        <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 class="mb-6 text-title-sm font-bold text-heading">{{ t('checkout.title') }}</h1>

          <form [formGroup]="form" (ngSubmit)="submit()" class="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div class="space-y-6">
              <!-- Customer -->
              <section class="surface-card rounded-2xl border p-6">
                <h2 class="mb-4 flex items-center gap-2 text-lg font-semibold text-heading">
                  <app-icon name="user" [size]="20" /> {{ t('checkout.contactInfo') }}
                </h2>
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field [control]="name" name="name" [label]="t('checkout.name')" [placeholder]="t('checkout.namePlaceholder')" [errorText]="t('checkout.errors.name')" />
                  <app-form-field [control]="phone" name="phone" [label]="t('checkout.phone')" placeholder="(11) 90000-0000" [errorText]="t('checkout.errors.phone')" />
                </div>
                @if (cart.orderType() === 'delivery') {
                  <div class="mt-4">
                    <app-form-field [control]="address" name="address" [label]="t('checkout.address')" [placeholder]="t('checkout.addressPlaceholder')" [errorText]="t('checkout.errors.address')" />
                  </div>
                }
                <p class="mt-3 flex items-center gap-2 text-xs text-muted">
                  <app-icon [name]="cart.orderType() === 'delivery' ? 'bike' : 'shopping-bag'" [size]="14" />
                  {{ cart.orderType() === 'delivery' ? t('checkout.deliveryNote') : t('checkout.pickupNote') }}
                </p>
              </section>

              <!-- Payment -->
              <section class="surface-card rounded-2xl border p-6">
                <h2 class="mb-4 flex items-center gap-2 text-lg font-semibold text-heading">
                  <app-icon name="credit-card" [size]="20" /> {{ t('checkout.payment') }}
                </h2>
                <div class="grid gap-3 sm:grid-cols-3">
                  @for (p of payments; track p.id) {
                    <button
                      type="button"
                      (click)="payment.set(p.id)"
                      [class]="
                        'flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ' +
                        (payment() === p.id
                          ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                          : 'border-themed text-body')
                      "
                    >
                      <app-icon [name]="p.icon" [size]="18" /> {{ t('payment.' + p.id) }}
                    </button>
                  }
                </div>
                <p class="mt-3 text-xs text-muted">{{ t('checkout.paymentMock') }}</p>
              </section>
            </div>

            <!-- Review -->
            <aside class="surface-card h-fit rounded-2xl border p-6">
              <h2 class="text-lg font-semibold text-heading">{{ t('checkout.review') }}</h2>
              <ul class="mt-4 space-y-2 text-sm">
                @for (it of cart.items(); track it.id) {
                  <li class="flex justify-between gap-2">
                    <span class="text-body">{{ it.qty }}× {{ t('menu.items.' + it.nameKey + '.name') }}</span>
                    <span class="font-medium text-heading">{{ price(it.unitPrice * it.qty, lang) }}</span>
                  </li>
                }
              </ul>
              <dl class="mt-4 space-y-2 border-t border-themed pt-4 text-sm">
                <div class="flex justify-between"><dt class="text-muted">{{ t('cart.subtotal') }}</dt><dd class="text-heading">{{ price(cart.subtotal(), lang) }}</dd></div>
                @if (cart.discount() > 0) {
                  <div class="flex justify-between text-success-600"><dt>{{ t('cart.discount') }}</dt><dd>- {{ price(cart.discount(), lang) }}</dd></div>
                }
                <div class="flex justify-between"><dt class="text-muted">{{ t('cart.deliveryFee') }}</dt><dd class="text-heading">{{ cart.deliveryFee() === 0 ? t('cart.free') : price(cart.deliveryFee(), lang) }}</dd></div>
              </dl>
              <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
                <span class="font-semibold text-heading">{{ t('cart.total') }}</span>
                <span class="text-xl font-bold text-heading">{{ price(cart.total(), lang) }}</span>
              </div>
              <button type="submit" class="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600">
                <app-icon name="check-circle" [size]="18" /> {{ t('checkout.confirm') }}
              </button>
            </aside>
          </form>
        </div>
      }
    </ng-container>
  `,
})
export class CheckoutPageComponent {
  cart = inject(CartService);
  private restaurant = inject(RestaurantService);
  private ui = inject(UiService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly payments = PAYMENTS;
  readonly payment = signal<PaymentMethod>('pix');

  readonly form = this.fb.group({
    name: ['', Validators.required],
    phone: ['', Validators.required],
    address: [''],
  });

  get name() {
    return this.form.controls.name;
  }
  get phone() {
    return this.form.controls.phone;
  }
  get address() {
    return this.form.controls.address;
  }

  constructor() {
    usePageTitle('checkout.title');
    // Address is required only for delivery.
    effect(() => {
      if (this.cart.orderType() === 'delivery') this.address.setValidators(Validators.required);
      else this.address.clearValidators();
      this.address.updateValueAndValidity({ emitEvent: false });
    });
  }

  price(value: number, lang: string) {
    return formatPrice(value, lang);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const order = this.restaurant.placeOrder({
      customer: v.name!,
      phone: v.phone!,
      address: this.cart.orderType() === 'delivery' ? v.address! : undefined,
      type: this.cart.orderType(),
      lines: this.cart.items(),
      subtotal: this.cart.subtotal(),
      deliveryFee: this.cart.deliveryFee(),
      discount: this.cart.discount(),
      total: this.cart.total(),
      paymentMethod: this.payment(),
    });
    this.cart.clear();
    this.ui.notifySuccess(this.transloco.translate('checkout.placed'));
    this.router.navigate(['/pedido', order.code]);
  }
}
