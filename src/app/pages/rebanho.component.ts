import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Animal {
  id: string;
  especie: string;
  raca: string;
  quantidade: number;
  pesoMedio: string;
  setor: string;
  vacinado: string;
  status: string;
}

const REBANHO: Animal[] = [
  { id: '1', especie: 'Bovino', raca: 'Nelore', quantidade: 320, pesoMedio: '480 kg', setor: 'Curral A', vacinado: 'Sim', status: 'Saudável' },
  { id: '2', especie: 'Bovino', raca: 'Angus', quantidade: 180, pesoMedio: '520 kg', setor: 'Curral B', vacinado: 'Sim', status: 'Saudável' },
  { id: '3', especie: 'Suíno', raca: 'Large White', quantidade: 240, pesoMedio: '95 kg', setor: 'Granja 1', vacinado: 'Sim', status: 'Saudável' },
  { id: '4', especie: 'Suíno', raca: 'Landrace', quantidade: 160, pesoMedio: '88 kg', setor: 'Granja 2', vacinado: 'Pendente', status: 'Em observação' },
  { id: '5', especie: 'Ovino', raca: 'Dorper', quantidade: 90, pesoMedio: '42 kg', setor: 'Pasto C', vacinado: 'Sim', status: 'Saudável' },
  { id: '6', especie: 'Caprino', raca: 'Boer', quantidade: 65, pesoMedio: '35 kg', setor: 'Pasto D', vacinado: 'Sim', status: 'Saudável' },
  { id: '7', especie: 'Bovino', raca: 'Brahman', quantidade: 110, pesoMedio: '460 kg', setor: 'Curral C', vacinado: 'Pendente', status: 'Em tratamento' },
  { id: '8', especie: 'Avicultura', raca: 'Cobb 500', quantidade: 12000, pesoMedio: '2,8 kg', setor: 'Aviário 1', vacinado: 'Sim', status: 'Saudável' },
];

@Component({
  selector: 'app-rebanho',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Rebanho</h1>
        <p class="mt-1 text-sm text-muted">Controle do plantel — espécie, raça, peso médio e estado sanitário.</p>
      </div>

      <app-card title="Plantel cadastrado" subtitle="Filtre por status ou busque por espécie e raça" icon="users" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar rebanho..."
              class="h-9 w-44 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos</option>
            <option value="Saudável">Saudável</option>
            <option value="Em observação">Em observação</option>
            <option value="Em tratamento">Em tratamento</option>
          </select>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'lote selecionado' : 'lotes selecionados' }}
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
                <th class="py-3 pr-4 font-medium">Espécie</th>
                <th class="py-3 pr-4 font-medium">Raça</th>
                <th class="py-3 pr-4 font-medium">Quantidade</th>
                <th class="py-3 pr-4 font-medium">Peso Médio</th>
                <th class="py-3 pr-4 font-medium">Setor</th>
                <th class="py-3 pr-4 font-medium">Vacinado</th>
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
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.especie }}</td>
                  <td class="py-3 pr-4">{{ row.raca }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.quantidade.toLocaleString('pt-BR') }}</td>
                  <td class="py-3 pr-4">{{ row.pesoMedio }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.setor }}</td>
                  <td class="py-3 pr-4">
                    <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium"
                      [class]="row.vacinado === 'Sim'
                        ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'
                        : 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500'">
                      {{ row.vacinado }}
                    </span>
                  </td>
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
                  <td colspan="9" class="py-8 text-center text-sm text-muted">Nenhum animal encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class RebanhoPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return REBANHO.filter((r) => {
      if (this.search) {
        const term = this.search.toLowerCase();
        if (!r.especie.toLowerCase().includes(term) && !r.raca.toLowerCase().includes(term)) return false;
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
    this.ui.setPageTitle('Rebanho');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Saudável') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Em observação') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
