import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { CATEGORIES } from '../../data/categories';
import type { CategoryId } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

@Component({
  selector: 'app-category-tabs',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" *transloco="let t">
      @for (tab of tabs(); track tab.id) {
        @let active = value === tab.id;
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="active"
          (click)="changed.emit(tab.id)"
          [class]="
            'flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ' +
            (active
              ? 'border-brand-500 bg-brand-500 text-white'
              : 'border-themed text-body hover:border-brand-300 hover:text-brand-600')
          "
        >
          <app-icon [name]="tab.icon" [size]="16" />
          {{ tab.id === 'all' ? t('menu.allCategories') : t('categories.' + tab.id) }}
        </button>
      }
    </div>
  `,
})
export class CategoryTabsComponent {
  @Input() value: CategoryId | 'all' = 'all';
  @Input() set showAll(v: boolean) {
    this._showAll.set(v);
  }
  private _showAll = signal(true);
  @Output() changed = new EventEmitter<CategoryId | 'all'>();

  readonly tabs = computed<{ id: CategoryId | 'all'; icon: string }[]>(() => [
    ...(this._showAll() ? [{ id: 'all' as const, icon: 'list' }] : []),
    ...CATEGORIES.map((c) => ({ id: c.id, icon: c.icon })),
  ]);
}
