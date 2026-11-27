import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { StatsCardComponent } from '@app/components/ui/stats-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

// Produção mensal em toneladas (últimos 6 meses)
const PRODUCAO = [
  { label: 'Jan', value: 52, amount: '3.240' },
  { label: 'Fev', value: 68, amount: '4.890' },
  { label: 'Mar', value: 80, amount: '6.120' },
  { label: 'Abr', value: 74, amount: '5.540' },
  { label: 'Mai', value: 90, amount: '7.380' },
  { label: 'Jun', value: 61, amount: '4.210' },
];

// Top culturas por área plantada
const TOP_CULTURAS = [
  { label: 'Soja', area: '820 ha', delta: '+12,3%', bg: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400' },
  { label: 'Milho', area: '540 ha', delta: '+5,7%', bg: 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500' },
  { label: 'Algodão', area: '310 ha', delta: '+8,1%', bg: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500' },
  { label: 'Sorgo', area: '180 ha', delta: '-2,4%', bg: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500' },
  { label: 'Feijão', area: '90 ha', delta: '+1,2%', bg: 'bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-500' },
];

const ATIVIDADE = [
  { id: 1, talhao: 'Talhão A-01', responsavel: 'Carlos Mendes', cultura: 'Soja', volume: '450 t', status: 'Colhido', data: 'Hoje, 07:30' },
  { id: 2, talhao: 'Talhão B-03', responsavel: 'Ana Ferreira', cultura: 'Milho', volume: '320 t', status: 'Em andamento', data: 'Ontem, 14:00' },
  { id: 3, talhao: 'Talhão C-02', responsavel: 'João Oliveira', cultura: 'Algodão', volume: '180 t', status: 'Aguardando', data: '25 jun' },
  { id: 4, talhao: 'Talhão D-05', responsavel: 'Patrícia Leal', cultura: 'Soja', volume: '510 t', status: 'Colhido', data: '23 jun' },
  { id: 5, talhao: 'Talhão A-04', responsavel: 'Ricardo Neto', cultura: 'Sorgo', volume: '290 t', status: 'Cancelado', data: '20 jun' },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CardComponent, StatsCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-title-sm font-bold text-heading">Dashboard</h1>
          <p class="mt-1 text-sm text-muted">Visão geral da produção agrícola dos últimos 30 dias.</p>
        </div>
        <div class="flex items-center gap-2">
          <select class="surface-card h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring">
            <option>Últimos 30 dias</option>
            <option>Últimos 7 dias</option>
            <option>Esta safra</option>
            <option>Este ano</option>
          </select>
          <button class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white shadow-theme-xs hover:bg-brand-600">
            <app-icon name="plus" [size]="16" /> Novo relatório
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card title="Talhões Ativos" value="48" icon="map-pin" accent="brand" trend="up" trendValue="6,25%" />
        <app-stats-card title="Área Total" value="2.340 ha" icon="leaf" accent="success" trend="up" trendValue="5,0%" />
        <app-stats-card title="Produção Estimada" value="12.800 t" icon="wheat" accent="warning" trend="up" trendValue="8,2%" />
        <app-stats-card title="Custo de Insumos" value="R$ 342.500" icon="flask" accent="info" trend="down" trendValue="2,1%" />
      </div>

      <div class="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <app-card title="Produção mensal (t)" subtitle="Volume colhido nos últimos 6 meses" icon="chart" class="xl:col-span-2 block">
          <div class="space-y-4">
            @for (row of producao; track row.label) {
              <div class="flex items-center gap-4">
                <span class="w-12 text-xs font-medium text-muted">{{ row.label }}</span>
                <div class="flex h-3 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div class="bg-brand-500 transition-all" [style.width.%]="row.value"></div>
                </div>
                <span class="w-20 text-right text-sm font-medium text-heading">{{ row.amount }} t</span>
              </div>
            }
          </div>
        </app-card>

        <app-card title="Top Culturas" subtitle="Por área plantada (ha)" icon="leaf">
          <ul class="space-y-4">
            @for (src of topCulturas; track src.label) {
              <li class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold" [class]="src.bg">
                    {{ src.label.charAt(0) }}
                  </span>
                  <div>
                    <p class="text-sm font-medium text-heading">{{ src.label }}</p>
                    <p class="text-xs text-muted">{{ src.area }} plantados</p>
                  </div>
                </div>
                <span class="text-xs font-semibold" [class]="src.delta.startsWith('-') ? 'text-error-500' : 'text-success-600'">{{ src.delta }}</span>
              </li>
            }
          </ul>
        </app-card>
      </div>

      <app-card title="Colheitas recentes" subtitle="Últimas operações registradas nos talhões" icon="wheat">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="py-3 pr-4 font-medium">Talhão</th>
                <th class="py-3 pr-4 font-medium">Responsável</th>
                <th class="py-3 pr-4 font-medium">Cultura</th>
                <th class="py-3 pr-4 font-medium">Volume</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 font-medium">Data</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of atividade; track row.id) {
                <tr class="text-body">
                  <td class="py-3 pr-4">
                    <div class="flex items-center gap-3">
                      <span class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                        {{ row.talhao.split('-')[0].replace('Talhão ','').trim() }}
                      </span>
                      <span class="text-heading">{{ row.talhao }}</span>
                    </div>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.responsavel }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.cultura }}</td>
                  <td class="py-3 pr-4">{{ row.volume }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4 text-muted">{{ row.data }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class DashboardPageComponent implements OnInit {
  private ui = inject(UiService);

  protected producao = PRODUCAO;
  protected topCulturas = TOP_CULTURAS;
  protected atividade = ATIVIDADE;

  ngOnInit() {
    this.ui.setPageTitle('Dashboard');
  }

  statusClass(status: string) {
    if (status === 'Colhido') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em andamento') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Aguardando') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
