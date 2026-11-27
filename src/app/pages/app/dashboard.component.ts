import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '../../core/page-title';
import { AuthService } from '../../core/services/auth.service';
import { RestaurantService } from '../../core/services/restaurant.service';
import { SALES_SERIES, TOP_ITEMS } from '../../data/orders';
import { computeMetrics } from '../../data/query';
import { formatPrice, formatCompact, formatTime } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { StatsCardComponent } from '../../components/ui/stats-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { StatusPillComponent } from '../../components/restaurant/status-pill.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, PageHeaderComponent, StatsCardComponent, ApexChartComponent, StatusPillComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card [title]="t('dashboard.kpis.revenue')" [value]="price(metrics().revenueToday, lang)" icon="dollar" accent="brand" trend="up" trendValue="14%" />
        <app-stats-card [title]="t('dashboard.kpis.orders')" [value]="metrics().ordersToday" icon="inbox" accent="info" trend="up" trendValue="8%" />
        <app-stats-card [title]="t('dashboard.kpis.avgTicket')" [value]="price(metrics().avgTicket, lang)" icon="ticket" accent="success" trend="up" trendValue="3%" />
        <app-stats-card [title]="t('dashboard.kpis.items')" [value]="metrics().itemsSold" icon="utensils" accent="warning" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.salesTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="area"
              [height]="300"
              [series]="[
                { name: t('dashboard.revenueLegend'), data: sales.revenue },
                { name: t('dashboard.ordersLegend'), data: sales.orders }
              ]"
              [options]="salesOptions(lang)"
            />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.topTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="bar"
              [height]="300"
              [series]="[{ name: t('dashboard.soldLegend'), data: topSold }]"
              [options]="topOptions()"
            />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentOrders') }}</h3>
            <a routerLink="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-4 overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.code') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.customer') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.status') }}</th>
                  <th class="pb-2 pr-4 font-medium">{{ t('kds.columns.time') }}</th>
                  <th class="pb-2 text-right font-medium">{{ t('kds.columns.total') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (o of recent(); track o.code) {
                  <tr class="border-b border-themed last:border-0">
                    <td class="py-3 pr-4 font-medium text-heading">{{ o.code }}</td>
                    <td class="py-3 pr-4 text-muted">{{ o.customer }}</td>
                    <td class="py-3 pr-4"><app-status-pill [status]="o.status" size="sm" /></td>
                    <td class="py-3 pr-4 text-muted">{{ time(o.createdAt, lang) }}</td>
                    <td class="py-3 text-right font-semibold text-heading">{{ price(o.total, lang) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.topRanking') }}</h3>
          <ul class="mt-4 space-y-4">
            @for (item of topItems; track item.itemId; let i = $index) {
              <li class="flex items-center gap-3">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15">{{ i + 1 }}</span>
                <div class="flex-1">
                  <p class="text-sm font-medium text-heading">{{ t('menu.items.' + item.nameKey + '.name') }}</p>
                  <p class="text-xs text-muted">{{ t('dashboard.unitsSold', { count: item.sold }) }}</p>
                </div>
                <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ compact(item.revenue, lang) }}</span>
              </li>
            }
          </ul>
          <div class="mt-5 flex items-center gap-2 rounded-xl bg-success-50 p-3 text-sm dark:bg-success-500/10">
            <app-icon name="check-circle" [size]="18" class="text-success-600" />
            <span class="text-success-700 dark:text-success-500">{{ t('dashboard.kitchenOk', { count: metrics().activeOrders }) }}</span>
          </div>
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private restaurant = inject(RestaurantService);
  private transloco = inject(TranslocoService);

  get lang() {
    return this.transloco.getActiveLang();
  }

  readonly sales = SALES_SERIES;
  readonly topItems = TOP_ITEMS;
  readonly topSold = TOP_ITEMS.map((i) => i.sold);

  readonly metrics = computed(() => computeMetrics(this.restaurant.orders()));
  readonly recent = computed(() =>
    [...this.restaurant.orders()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)
  );

  constructor() {
    usePageTitle('dashboard.title');
  }

  salesOptions(lang: string): ApexOptions {
    return {
      chart: { type: 'area' },
      xaxis: { categories: this.sales.categories },
      yaxis: { labels: { formatter: (v: number) => formatCompact(v, lang) } },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
      legend: { show: true, position: 'top' },
      colors: ['#465fff', '#12b76a'],
    };
  }

  topOptions(): ApexOptions {
    return {
      chart: { type: 'bar' },
      plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '62%' } },
      xaxis: { categories: TOP_ITEMS.map((i) => this.transloco.translate<string>(`menu.items.${i.nameKey}.name`)) },
      colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438'],
      legend: { show: false },
      dataLabels: { enabled: true },
    };
  }

  price(value: number, lang: string) {
    return formatPrice(value, lang);
  }
  compact(value: number, lang: string) {
    return formatCompact(value, lang);
  }
  time(iso: string, lang: string) {
    return formatTime(iso, lang);
  }
}
