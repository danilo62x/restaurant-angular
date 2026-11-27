import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, type TabItem } from '../../components/ui/tabs.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, AvatarComponent, SwitchToggleComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-6">
        <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="max-w-xl space-y-4">
                <div class="flex items-center gap-4">
                  <app-avatar [name]="auth.user()?.name" size="lg" />
                  <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                    {{ t('settings.profile.changePhoto') }}
                  </button>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field [control]="profileForm.controls.name" name="name" [label]="t('settings.profile.name')" />
                  <app-form-field [control]="profileForm.controls.email" name="email" type="email" [label]="t('settings.profile.email')" />
                </div>
                <app-form-field [control]="profileForm.controls.role" name="role" [label]="t('settings.profile.role')" />
                <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('settings.profile.save') }}
                </button>
              </form>
            }
            @case (1) {
              <form [formGroup]="restaurantForm" (ngSubmit)="saveRestaurant()" class="max-w-xl space-y-4">
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field [control]="restaurantForm.controls.name" name="rname" [label]="t('settings.restaurant.name')" />
                  <app-form-field [control]="restaurantForm.controls.phone" name="rphone" [label]="t('settings.restaurant.phone')" />
                </div>
                <app-form-field [control]="restaurantForm.controls.address" name="raddress" [label]="t('settings.restaurant.address')" />
                <div class="grid gap-4 sm:grid-cols-3">
                  <app-form-field [control]="restaurantForm.controls.fee" name="fee" type="number" [label]="t('settings.restaurant.fee')" />
                  <app-form-field [control]="restaurantForm.controls.minOrder" name="minOrder" type="number" [label]="t('settings.restaurant.minOrder')" />
                  <app-form-field [control]="restaurantForm.controls.radius" name="radius" type="number" [label]="t('settings.restaurant.radius')" />
                </div>
                <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </form>
            }
            @case (2) {
              <div class="max-w-xl">
                @for (row of notifRows; track row.key) {
                  <div class="flex items-center justify-between border-b border-themed py-4 last:border-0">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notifications.' + row.key) }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notifications.' + row.key + 'Desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="notif()[row.key]" (changed)="setNotif(row.key, $event)" />
                  </div>
                }
                <button type="button" (click)="saveNotif()" class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  auth = inject(AuthService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  readonly tab = signal(0);

  readonly tabs = computed<TabItem[]>(() => {
    const lang = this.transloco.getActiveLang();
    void lang;
    return [
      { label: this.transloco.translate('settings.tabs.profile'), icon: 'user' },
      { label: this.transloco.translate('settings.tabs.restaurant'), icon: 'utensils' },
      { label: this.transloco.translate('settings.tabs.notifications'), icon: 'bell' },
    ];
  });

  readonly profileForm = this.fb.group({
    name: [''],
    email: [''],
    role: [''],
  });

  readonly restaurantForm = this.fb.group({
    name: ['Cantina Bella'],
    phone: ['(11) 4002-8922'],
    address: ['Av. Paulista, 1000 — São Paulo, SP'],
    fee: [9.9],
    minOrder: [30],
    radius: [8],
  });

  readonly notifRows: { key: 'newOrders' | 'ready' | 'daily' | 'marketing' }[] = [
    { key: 'newOrders' },
    { key: 'ready' },
    { key: 'daily' },
    { key: 'marketing' },
  ];
  readonly notif = signal<Record<'newOrders' | 'ready' | 'daily' | 'marketing', boolean>>({
    newOrders: true,
    ready: true,
    daily: false,
    marketing: false,
  });

  constructor() {
    usePageTitle('settings.title');
    // Reinitialize the profile form from the persisted user.
    effect(() => {
      const u = this.auth.user();
      this.profileForm.reset({ name: u?.name ?? '', email: u?.email ?? '', role: u?.role ?? '' }, { emitEvent: false });
      this.restaurantForm.controls.name.setValue(u?.restaurant ?? 'Cantina Bella', { emitEvent: false });
    });
  }

  setNotif(key: 'newOrders' | 'ready' | 'daily' | 'marketing', val: boolean) {
    this.notif.update((n) => ({ ...n, [key]: val }));
  }

  saveProfile() {
    const v = this.profileForm.getRawValue();
    this.auth.updateProfile({ name: v.name ?? '', email: v.email ?? '', role: v.role ?? '' });
    this.ui.notifySuccess(this.transloco.translate('settings.profile.saved'));
  }

  saveRestaurant() {
    this.ui.notifySuccess(this.transloco.translate('settings.restaurant.saved'));
  }

  saveNotif() {
    this.ui.notifySuccess(this.transloco.translate('settings.notifications.saved'));
  }
}
