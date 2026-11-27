import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-themed surface-card" *transloco="let t">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="grid gap-8 lg:grid-cols-4">
          <div class="max-w-sm">
            <a routerLink="/" class="flex items-center gap-2.5">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <app-icon name="utensils" [size]="18" />
              </span>
              <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
            </a>
            <p class="mt-4 text-sm text-muted">{{ t('footer.tagline') }}</p>
            <div class="mt-4 flex items-center gap-3">
              @for (icon of socials; track icon) {
                <a
                  href="#"
                  [attr.aria-label]="icon"
                  class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
                >
                  <app-icon [name]="icon" [size]="16" />
                </a>
              }
            </div>
          </div>

          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('footer.menu') }}</h4>
            <ul class="mt-3 space-y-2 text-sm">
              <li><a routerLink="/cardapio" class="text-muted transition hover:text-brand-600">{{ t('nav.menu') }}</a></li>
              <li><a routerLink="/carrinho" class="text-muted transition hover:text-brand-600">{{ t('nav.cart') }}</a></li>
              <li><a routerLink="/sobre" class="text-muted transition hover:text-brand-600">{{ t('nav.about') }}</a></li>
              <li><a routerLink="/contato" class="text-muted transition hover:text-brand-600">{{ t('nav.contact') }}</a></li>
            </ul>
          </div>

          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('footer.hours') }}</h4>
            <ul class="mt-3 space-y-2 text-sm text-muted">
              <li>{{ t('footer.weekdays') }}: 11h – 23h</li>
              <li>{{ t('footer.weekend') }}: 11h – 00h</li>
              <li class="flex items-center gap-1.5 text-success-600">
                <span class="h-2 w-2 rounded-full bg-success-500"></span> {{ t('footer.openNow') }}
              </li>
            </ul>
          </div>

          <div>
            <h4 class="text-sm font-semibold text-heading">{{ t('footer.contact') }}</h4>
            <ul class="mt-3 space-y-2 text-sm text-muted">
              <li class="flex items-center gap-2"><app-icon name="map-pin" [size]="15" /> {{ t('footer.address') }}</li>
              <li class="flex items-center gap-2"><app-icon name="phone" [size]="15" /> (11) 4002-8922</li>
              <li class="flex items-center gap-2"><app-icon name="mail" [size]="15" /> contato&#64;cantinabella.com</li>
            </ul>
          </div>
        </div>

        <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p class="text-xs text-muted">© {{ year }} {{ t('brand') }}. {{ t('footer.rights') }}</p>
          <p class="text-xs text-muted">{{ t('footer.madeWith') }}</p>
        </div>
      </div>
    </footer>
  `,
})
export class PublicFooterComponent {
  year = new Date().getFullYear();
  socials = ['instagram', 'facebook', 'globe'];
}
