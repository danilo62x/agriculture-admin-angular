import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Colheita {
  id: string;
  talhao: string;
  cultura: string;
  volumeKg: string;
  umidade: string;
  impureza: string;
  operador: string;
  data: string;
  status: string;
}

const COLHEITAS: Colheita[] = [
  { id: '1', talhao: 'Talhão A-01', cultura: 'Soja', volumeKg: '27.000 kg', umidade: '12,5%', impureza: '0,8%', operador: 'Carlos Mendes', data: '25/06/2026', status: 'Concluída' },
  { id: '2', talhao: 'Talhão B-03', cultura: 'Milho', volumeKg: '19.200 kg', umidade: '14,2%', impureza: '1,1%', operador: 'Ana Ferreira', data: '24/06/2026', status: 'Em andamento' },
  { id: '3', talhao: 'Talhão C-02', cultura: 'Algodão', volumeKg: '10.800 kg', umidade: '10,8%', impureza: '0,5%', operador: 'João Oliveira', data: '23/06/2026', status: 'Aguardando' },
  { id: '4', talhao: 'Talhão D-05', cultura: 'Soja', volumeKg: '30.600 kg', umidade: '13,0%', impureza: '0,9%', operador: 'Patrícia Leal', data: '20/06/2026', status: 'Concluída' },
  { id: '5', talhao: 'Talhão A-04', cultura: 'Sorgo', volumeKg: '17.400 kg', umidade: '15,5%', impureza: '1,4%', operador: 'Ricardo Neto', data: '18/06/2026', status: 'Cancelada' },
  { id: '6', talhao: 'Talhão B-02', cultura: 'Soja', volumeKg: '24.300 kg', umidade: '12,1%', impureza: '0,7%', operador: 'Ana Ferreira', data: '15/06/2026', status: 'Concluída' },
  { id: '7', talhao: 'Talhão D-02', cultura: 'Milho', volumeKg: '22.500 kg', umidade: '13,8%', impureza: '1,0%', operador: 'Patrícia Leal', data: '12/06/2026', status: 'Concluída' },
  { id: '8', talhao: 'Talhão C-01', cultura: 'Feijão', volumeKg: '3.150 kg', umidade: '11,5%', impureza: '0,6%', operador: 'João Oliveira', data: '10/06/2026', status: 'Concluída' },
];

@Component({
  selector: 'app-colheitas',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Colheitas</h1>
        <p class="mt-1 text-sm text-muted">Registro de colheitas com volume, umidade e status de cada operação.</p>
      </div>

      <app-card title="Registro de colheitas" subtitle="Filtre por status ou busque pelo talhão e cultura" icon="wheat" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar..."
              class="h-9 w-44 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos</option>
            <option value="Concluída">Concluída</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Aguardando">Aguardando</option>
            <option value="Cancelada">Cancelada</option>
          </select>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'colheita selecionada' : 'colheitas selecionadas' }}
            </span>
            <div class="flex gap-2">
              <button class="rounded-md border border-brand-300 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100 dark:border-brand-500/40 dark:text-brand-400 dark:hover:bg-brand-500/20">Exportar</button>
              <button class="rounded-md border border-error-300 bg-white px-2.5 py-1 text-xs font-medium text-error-700 hover:bg-error-50 dark:border-error-500/40 dark:bg-transparent dark:text-error-400 dark:hover:bg-error-500/10">Excluir</button>
            </div>
          </div>
        }

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-themed text-xs uppercase tracking-wide text-muted">
              <tr>
                <th class="w-12 py-3">
                  <input type="checkbox" [checked]="allSelected()" (change)="toggleAll()" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                </th>
                <th class="py-3 pr-4 font-medium">Talhão</th>
                <th class="py-3 pr-4 font-medium">Cultura</th>
                <th class="py-3 pr-4 font-medium">Volume</th>
                <th class="py-3 pr-4 font-medium">Umidade</th>
                <th class="py-3 pr-4 font-medium">Impureza</th>
                <th class="py-3 pr-4 font-medium">Operador</th>
                <th class="py-3 pr-4 font-medium">Data</th>
                <th class="py-3 pr-4 font-medium">Status</th>
                <th class="py-3 pr-4 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-themed">
              @for (row of filtered(); track row.id) {
                <tr class="text-body">
                  <td class="py-3">
                    <input type="checkbox" [checked]="selected().includes(row.id)" (change)="toggleRow(row.id)" class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800" />
                  </td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.talhao }}</td>
                  <td class="py-3 pr-4">{{ row.cultura }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.volumeKg }}</td>
                  <td class="py-3 pr-4">{{ row.umidade }}</td>
                  <td class="py-3 pr-4">{{ row.impureza }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.operador }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.data }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium" [class]="statusClass(row.status)">{{ row.status }}</span>
                  </td>
                  <td class="py-3 pr-4">
                    <div class="flex items-center justify-end gap-1">
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="eye" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-gray-800"><app-icon name="edit" [size]="16" /></button>
                      <button class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"><app-icon name="trash" [size]="16" /></button>
                    </div>
                  </td>
                </tr>
              }
              @if (filtered().length === 0) {
                <tr>
                  <td colspan="10" class="py-8 text-center text-sm text-muted">Nenhuma colheita encontrada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class ColheitasPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return COLHEITAS.filter((r) => {
      if (this.search) {
        const term = this.search.toLowerCase();
        if (!r.talhao.toLowerCase().includes(term) && !r.cultura.toLowerCase().includes(term)) return false;
      }
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Colheitas');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Concluída') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em andamento') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Aguardando') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
