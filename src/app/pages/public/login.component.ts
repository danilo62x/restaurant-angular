import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { AuthService, DEMO_CREDENTIALS } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4 py-10 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900"
      *transloco="let t"
    >
      <div class="absolute inset-0 -z-10 overflow-hidden">
        <div class="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-500/10"></div>
        <div class="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-warning-100/60 blur-3xl dark:bg-brand-700/10"></div>
      </div>

      <div class="w-full max-w-md">
        <div class="mb-6 flex flex-col items-center">
          <a routerLink="/" class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md">
            <app-icon name="utensils" [size]="26" />
          </a>
          <h1 class="mt-5 text-title-sm font-bold text-heading">{{ t('auth.loginTitle') }}</h1>
          <p class="mt-2 text-center text-sm text-muted">{{ t('auth.loginSubtitle') }}</p>
        </div>

        <div class="surface-card rounded-2xl border p-6 shadow-theme-md md:p-8">
          <form (ngSubmit)="handleSubmit()" class="space-y-5">
            <div>
              <label class="mb-2 block text-sm font-medium text-heading" for="email">{{ t('auth.email') }}</label>
              <div class="relative">
                <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <app-icon name="mail" [size]="18" />
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  [(ngModel)]="email"
                  name="email"
                  placeholder="seu@email.com"
                  class="h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
                />
              </div>
            </div>

            <div>
              <label class="mb-2 block text-sm font-medium text-heading" for="password">{{ t('auth.password') }}</label>
              <div class="relative">
                <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <app-icon name="lock" [size]="18" />
                </span>
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  required
                  [(ngModel)]="password"
                  name="password"
                  placeholder="••••••••"
                  class="h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-10 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
                />
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  (click)="showPassword.set(!showPassword())"
                >
                  <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="18" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              [disabled]="loading()"
              class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-ring disabled:cursor-not-allowed disabled:opacity-60"
            >
              @if (loading()) {
                <span class="flex items-center gap-2">
                  <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                  {{ t('auth.loggingIn') }}
                </span>
              } @else {
                {{ t('auth.loginCta') }}
              }
            </button>

            @if (error()) {
              <p class="rounded-lg bg-error-50 px-4 py-2 text-center text-sm text-error-600 dark:bg-error-500/15 dark:text-error-500">{{ error() }}</p>
            }
          </form>

          <div class="mt-6 rounded-lg border border-dashed border-themed bg-gray-50/60 p-3 text-xs text-muted dark:bg-gray-900/40">
            <p class="font-medium text-body">{{ t('auth.demoTitle') }}</p>
            <p>{{ demo.email }} / {{ demo.password }}</p>
            <p class="mt-0.5">{{ t('auth.demoHint') }}</p>
          </div>
        </div>

        <p class="mt-6 text-center text-xs text-muted">
          <a routerLink="/" class="hover:text-brand-500">← {{ t('brand') }}</a>
        </p>
      </div>
    </div>
  `,
})
export class LoginPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private transloco = inject(TranslocoService);

  readonly demo = DEMO_CREDENTIALS;
  email = DEMO_CREDENTIALS.email;
  password = DEMO_CREDENTIALS.password;
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    usePageTitle('auth.loginTitle');
  }

  async handleSubmit() {
    this.error.set('');
    this.loading.set(true);
    const ok = await this.auth.login(this.email, this.password);
    this.loading.set(false);
    if (!ok) {
      this.error.set(this.transloco.translate('auth.loginError'));
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('auth.loginSuccess'));
    const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/app';
    this.router.navigateByUrl(redirect);
  }
}
