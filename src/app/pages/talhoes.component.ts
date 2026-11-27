import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Talhao {
  id: string;
  nome: string;
  area: string;
  cultura: string;
  responsavel: string;
  status: string;
  solo: string;
}

const TALHOES: Talhao[] = [
  { id: '1', nome: 'Talhão A-01', area: '120 ha', cultura: 'Soja', responsavel: 'Carlos Mendes', status: 'Ativo', solo: 'Argiloso' },
  { id: '2', nome: 'Talhão A-02', area: '95 ha', cultura: 'Milho', responsavel: 'Carlos Mendes', status: 'Ativo', solo: 'Latossolo' },
  { id: '3', nome: 'Talhão B-01', area: '210 ha', cultura: 'Algodão', responsavel: 'Ana Ferreira', status: 'Em preparo', solo: 'Argiloso' },
  { id: '4', nome: 'Talhão B-02', area: '180 ha', cultura: 'Soja', responsavel: 'Ana Ferreira', status: 'Ativo', solo: 'Arenoso' },
  { id: '5', nome: 'Talhão B-03', area: '140 ha', cultura: 'Milho', responsavel: 'Ana Ferreira', status: 'Colhido', solo: 'Latossolo' },
  { id: '6', nome: 'Talhão C-01', area: '75 ha', cultura: 'Feijão', responsavel: 'João Oliveira', status: 'Ativo', solo: 'Argiloso' },
  { id: '7', nome: 'Talhão C-02', area: '88 ha', cultura: 'Sorgo', responsavel: 'João Oliveira', status: 'Em preparo', solo: 'Latossolo' },
  { id: '8', nome: 'Talhão D-01', area: '310 ha', cultura: 'Soja', responsavel: 'Patrícia Leal', status: 'Ativo', solo: 'Argiloso' },
  { id: '9', nome: 'Talhão D-02', area: '155 ha', cultura: 'Milho', responsavel: 'Patrícia Leal', status: 'Colhido', solo: 'Arenoso' },
  { id: '10', nome: 'Talhão D-03', area: '200 ha', cultura: 'Algodão', responsavel: 'Ricardo Neto', status: 'Inativo', solo: 'Latossolo' },
];

@Component({
  selector: 'app-talhoes',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Talhões</h1>
        <p class="mt-1 text-sm text-muted">Gerencie as parcelas de terra e suas culturas associadas.</p>
      </div>

      <app-card title="Talhões cadastrados" subtitle="Filtre por status ou busque pelo nome" icon="map-pin" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar talhão..."
              class="h-9 w-44 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos</option>
            <option value="Ativo">Ativo</option>
            <option value="Em preparo">Em preparo</option>
            <option value="Colhido">Colhido</option>
            <option value="Inativo">Inativo</option>
          </select>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'talhão selecionado' : 'talhões selecionados' }}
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
                <th class="py-3 pr-4 font-medium">Área</th>
                <th class="py-3 pr-4 font-medium">Cultura</th>
                <th class="py-3 pr-4 font-medium">Responsável</th>
                <th class="py-3 pr-4 font-medium">Tipo de Solo</th>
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
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.nome }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.area }}</td>
                  <td class="py-3 pr-4">{{ row.cultura }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.responsavel }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.solo }}</td>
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
                  <td colspan="8" class="py-8 text-center text-sm text-muted">Nenhum talhão encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class TalhoesPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return TALHOES.filter((r) => {
      if (this.search && !r.nome.toLowerCase().includes(this.search.toLowerCase())) return false;
      if (this.statusFilter && r.status !== this.statusFilter) return false;
      return true;
    });
  });

  allSelected = computed(() => {
    const f = this.filtered();
    return f.length > 0 && f.every((r) => this.selected().includes(r.id));
  });

  ngOnInit() {
    this.ui.setPageTitle('Talhões');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Ativo') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em preparo') return 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400';
    if (status === 'Colhido') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
