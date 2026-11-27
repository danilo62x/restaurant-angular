import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { UiService } from '../../core/services/ui.service';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mb-10 text-center">
        <h1 class="text-title-sm font-bold text-heading">{{ t('contact.title') }}</h1>
        <p class="mt-2 text-sm text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div class="surface-card rounded-2xl border p-6 sm:p-8">
          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <app-form-field [control]="form.controls.name" name="name" [label]="t('contact.form.name')" [errorText]="t('contact.errors.name')" />
              <app-form-field [control]="form.controls.email" name="email" type="email" [label]="t('contact.form.email')" [errorText]="t('contact.errors.email')" />
            </div>
            <app-form-field [control]="form.controls.subject" name="subject" [label]="t('contact.form.subject')" />
            <app-form-field [control]="form.controls.message" name="message" control-type="textarea" [rows]="5" [label]="t('contact.form.message')" [errorText]="t('contact.errors.message')" />
            <button
              type="submit"
              [disabled]="submitting()"
              class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
            >
              <app-icon name="mail" [size]="16" /> {{ submitting() ? t('contact.form.sending') : t('contact.form.send') }}
            </button>
          </form>
        </div>

        <aside class="space-y-4">
          @for (i of info; track i.key) {
            <div class="surface-card flex gap-4 rounded-2xl border p-5">
              <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="i.icon" [size]="20" />
              </span>
              <div>
                <p class="text-sm font-semibold text-heading">{{ t('contact.info.' + i.key) }}</p>
                <p class="mt-0.5 text-sm text-muted">{{ t('contact.info.' + i.key + 'Value') }}</p>
              </div>
            </div>
          }
        </aside>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private fb = inject(FormBuilder);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly info = [
    { icon: 'map-pin', key: 'address' },
    { icon: 'phone', key: 'phone' },
    { icon: 'mail', key: 'email' },
    { icon: 'clock', key: 'hours' },
  ];

  readonly submitting = signal(false);

  readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: [''],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    usePageTitle('nav.contact');
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('contact.success'));
    this.form.reset({ name: '', email: '', subject: '', message: '' });
  }
}
