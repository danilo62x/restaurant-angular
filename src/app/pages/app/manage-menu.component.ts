import { ChangeDetectionStrategy, Component, ViewChild, TemplateRef, AfterViewInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { RestaurantService } from '../../core/services/restaurant.service';
import { UiService } from '../../core/services/ui.service';
import { CATEGORIES } from '../../data/categories';
import { formatPrice } from '../../lib/format';
import type { CategoryId, MenuItem } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-manage-menu-page',
  standalone: true,
  imports: [
    ReactiveFormsModule, TranslocoModule, PageHeaderComponent, DataTableComponent,
    ModalComponent, SwitchToggleComponent, BadgeComponent, FormFieldComponent, IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('manage.title')" [subtitle]="t('manage.subtitle')" [hasAction]="true">
        <button type="button" (click)="openCreate()" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('manage.new') }}
        </button>
      </app-page-header>

      @if (columns()) {
        <app-data-table [columns]="columns()!" [data]="restaurant.items()" [pageSize]="8" />
      }

      <!-- Cell templates -->
      <ng-template #nameCell let-item>
        <div class="flex items-center gap-3">
          <img [src]="item.image" alt="" class="h-10 w-10 rounded-lg object-cover" />
          <span class="font-medium text-heading">{{ t('menu.items.' + item.slug + '.name') }}</span>
        </div>
      </ng-template>
      <ng-template #categoryCell let-item>
        <span class="text-muted">{{ t('categories.' + item.category) }}</span>
      </ng-template>
      <ng-template #priceCell let-item>
        <span class="font-medium text-heading">{{ price(item.price, lang) }}</span>
      </ng-template>
      <ng-template #statusCell let-item>
        <app-badge [color]="item.available ? 'success' : 'gray'" [dot]="true">
          {{ item.available ? t('manage.available') : t('manage.unavailable') }}
        </app-badge>
      </ng-template>
      <ng-template #actionsCell let-item>
        <div class="flex items-center gap-1">
          <app-switch-toggle size="sm" [checked]="item.available" (changed)="restaurant.toggleAvailable(item.id)" />
          <button type="button" (click)="openEdit(item)" class="ml-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" [attr.aria-label]="t('common.edit')">
            <app-icon name="edit" [size]="16" />
          </button>
          <button type="button" (click)="remove(item)" class="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-error-50 hover:text-error-500 dark:hover:bg-error-500/10" [attr.aria-label]="t('common.delete')">
            <app-icon name="trash" [size]="16" />
          </button>
        </div>
      </ng-template>

      <!-- Create / edit modal -->
      <app-modal [open]="modalOpen()" (closed)="modalOpen.set(false)" [title]="editing() ? t('manage.editTitle') : t('manage.newTitle')">
        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
          <app-form-field [control]="form.controls.name" name="name" [label]="t('manage.columns.name')" [placeholder]="t('manage.namePlaceholder')" [errorText]="t('manage.errors.name')" />
          <div class="grid grid-cols-2 gap-4">
            <app-form-field [control]="form.controls.category" name="category" control-type="select" [label]="t('manage.columns.category')">
              @for (c of categories; track c.id) {
                <option [value]="c.id">{{ t('categories.' + c.id) }}</option>
              }
            </app-form-field>
            <app-form-field [control]="form.controls.price" name="price" type="number" [min]="0" [label]="t('manage.columns.price')" [errorText]="t('manage.errors.price')" />
          </div>
          <div class="flex items-center justify-between rounded-lg border border-themed px-3 py-2.5">
            <span class="text-sm text-body">{{ t('manage.availableToggle') }}</span>
            <app-switch-toggle [checked]="form.controls.available.value!" (changed)="form.controls.available.setValue($event)" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {{ editing() ? t('common.save') : t('manage.create') }}
            </button>
          </div>
        </form>
      </app-modal>
    </ng-container>
  `,
})
export class ManageMenuPageComponent implements AfterViewInit {
  restaurant = inject(RestaurantService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly categories = CATEGORIES;
  readonly modalOpen = signal(false);
  readonly editing = signal<MenuItem | null>(null);

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: MenuItem }>;
  @ViewChild('categoryCell', { static: true }) categoryCell!: TemplateRef<{ $implicit: MenuItem }>;
  @ViewChild('priceCell', { static: true }) priceCell!: TemplateRef<{ $implicit: MenuItem }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: MenuItem }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: MenuItem }>;

  readonly columns = signal<DataColumn<MenuItem>[] | null>(null);

  readonly form = this.fb.group({
    name: ['', Validators.required],
    category: ['principais' as CategoryId, Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    available: [true],
  });

  constructor() {
    usePageTitle('manage.title');
  }

  ngAfterViewInit() {
    this.columns.set([
      { key: 'slug', header: this.transloco.translate('manage.columns.name'), cell: this.nameCell },
      { key: 'category', header: this.transloco.translate('manage.columns.category'), cell: this.categoryCell },
      { key: 'price', header: this.transloco.translate('manage.columns.price'), cell: this.priceCell },
      { key: 'available', header: this.transloco.translate('manage.columns.status'), cell: this.statusCell },
      { key: 'actions', header: this.transloco.translate('manage.columns.actions'), sortable: false, cell: this.actionsCell },
    ]);
  }

  price(value: number, lang: string) {
    return formatPrice(value, lang);
  }

  openCreate() {
    this.editing.set(null);
    this.form.reset({ name: '', category: 'principais', price: 0, available: true });
    this.modalOpen.set(true);
  }

  openEdit(item: MenuItem) {
    this.editing.set(item);
    this.form.reset({
      name: this.transloco.translate(`menu.items.${item.slug}.name`),
      category: item.category,
      price: item.price,
      available: item.available,
    });
    this.modalOpen.set(true);
  }

  remove(item: MenuItem) {
    this.restaurant.removeItem(item.id);
    this.ui.notifySuccess(this.transloco.translate('manage.removed'));
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const editing = this.editing();
    if (editing) {
      this.restaurant.updateItem(editing.id, { category: v.category!, price: Number(v.price), available: !!v.available });
      this.ui.notifySuccess(this.transloco.translate('manage.updated'));
    } else {
      this.restaurant.addItem({
        slug: v.name!.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        category: v.category!,
        price: Number(v.price),
        tags: [],
        available: !!v.available,
      });
      this.ui.notifySuccess(this.transloco.translate('manage.created'));
    }
    this.modalOpen.set(false);
  }
}
