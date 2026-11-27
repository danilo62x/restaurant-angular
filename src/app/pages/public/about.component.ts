import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" *transloco="let t">
      <div class="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400">
            <app-icon name="utensils" [size]="14" /> {{ t('brand') }}
          </span>
          <h1 class="mt-5 text-title-md font-bold text-heading">{{ t('about.title') }}</h1>
          <p class="mt-4 text-base text-muted">{{ t('about.p1') }}</p>
          <p class="mt-3 text-base text-muted">{{ t('about.p2') }}</p>
          <a routerLink="/cardapio" class="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">
            <app-icon name="utensils" [size]="18" /> {{ t('home.hero.ctaPrimary') }}
          </a>
        </div>
        <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=720&h=560&fit=crop&q=70&auto=format" [alt]="t('about.title')" class="aspect-[5/4] w-full rounded-3xl object-cover shadow-theme-lg" />
      </div>

      <div class="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
        @for (s of stats; track s.key) {
          <div class="surface-card rounded-2xl border p-6 text-center">
            <p class="text-title-sm font-bold text-brand-600">{{ s.value }}</p>
            <p class="mt-1 text-sm text-muted">{{ t('about.stats.' + s.key) }}</p>
          </div>
        }
      </div>

      <div class="mt-14">
        <h2 class="mb-8 text-center text-title-sm font-bold text-heading">{{ t('about.valuesTitle') }}</h2>
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          @for (v of values; track v.key) {
            <div class="surface-card rounded-2xl border p-6">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="v.icon" [size]="24" />
              </span>
              <h3 class="mt-4 text-sm font-semibold text-heading">{{ t('about.values.' + v.key + '.title') }}</h3>
              <p class="mt-1 text-sm text-muted">{{ t('about.values.' + v.key + '.desc') }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  readonly values = [
    { icon: 'leaf', key: 'fresh' },
    { icon: 'flame', key: 'craft' },
    { icon: 'bike', key: 'fast' },
    { icon: 'heart', key: 'care' },
  ];
  readonly stats = [
    { value: '12k+', key: 'orders' },
    { value: '4.9', key: 'rating' },
    { value: '35min', key: 'avgTime' },
    { value: '24', key: 'dishes' },
  ];

  constructor() {
    usePageTitle('nav.about');
  }
}
