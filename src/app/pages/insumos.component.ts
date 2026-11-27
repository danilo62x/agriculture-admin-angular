import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UiService } from '@app/core/services/ui.service';
import { CardComponent } from '@app/components/ui/card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Insumo {
  id: string;
  produto: string;
  categoria: string;
  quantidade: string;
  unidade: string;
  estoqueMinimo: string;
  validade: string;
  status: string;
}

const INSUMOS: Insumo[] = [
  { id: '1', produto: 'Herbicida Glifosato 480 CS', categoria: 'Herbicida', quantidade: '850', unidade: 'L', estoqueMinimo: '200 L', validade: '12/2026', status: 'Em estoque' },
  { id: '2', produto: 'Inseticida Clorpirifós 480 EC', categoria: 'Inseticida', quantidade: '320', unidade: 'L', estoqueMinimo: '100 L', validade: '06/2026', status: 'Em estoque' },
  { id: '3', produto: 'Fungicida Azoxistrobina 200 SC', categoria: 'Fungicida', quantidade: '45', unidade: 'L', estoqueMinimo: '80 L', validade: '03/2027', status: 'Abaixo do mínimo' },
  { id: '4', produto: 'Fertilizante NPK 10-20-20', categoria: 'Fertilizante', quantidade: '12.400', unidade: 'kg', estoqueMinimo: '2.000 kg', validade: '01/2027', status: 'Em estoque' },
  { id: '5', produto: 'Ureia 45% N', categoria: 'Fertilizante', quantidade: '6.800', unidade: 'kg', estoqueMinimo: '1.500 kg', validade: '06/2027', status: 'Em estoque' },
  { id: '6', produto: 'Calcário Dolomítico', categoria: 'Corretivo', quantidade: '0', unidade: 't', estoqueMinimo: '5 t', validade: '—', status: 'Sem estoque' },
  { id: '7', produto: 'Semente Soja M8349 IPRO', categoria: 'Semente', quantidade: '2.200', unidade: 'sc', estoqueMinimo: '500 sc', validade: '07/2026', status: 'Em estoque' },
  { id: '8', produto: 'Adjuvante Óleo Mineral', categoria: 'Adjuvante', quantidade: '120', unidade: 'L', estoqueMinimo: '50 L', validade: '09/2026', status: 'Em estoque' },
  { id: '9', produto: 'Herbicida 2,4-D 806 SL', categoria: 'Herbicida', quantidade: '30', unidade: 'L', estoqueMinimo: '60 L', validade: '11/2026', status: 'Abaixo do mínimo' },
  { id: '10', produto: 'Inoculante Soja Bradyrhizobium', categoria: 'Inoculante', quantidade: '180', unidade: 'doses', estoqueMinimo: '50 doses', validade: '08/2026', status: 'Em estoque' },
];

@Component({
  selector: 'app-insumos',
  standalone: true,
  imports: [FormsModule, CardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-title-sm font-bold text-heading">Insumos</h1>
        <p class="mt-1 text-sm text-muted">Controle de estoque de defensivos, fertilizantes, sementes e corretivos.</p>
      </div>

      <app-card title="Estoque de insumos" subtitle="Filtre por status ou busque pelo produto/categoria" icon="flask" [hasHeaderSlot]="true">
        <div card-toolbar class="flex items-center gap-2">
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [(ngModel)]="search"
              placeholder="Buscar insumo..."
              class="h-9 w-44 rounded-lg border border-themed bg-gray-50 pl-9 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            class="surface-card h-9 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring"
          >
            <option value="">Todos</option>
            <option value="Em estoque">Em estoque</option>
            <option value="Abaixo do mínimo">Abaixo do mínimo</option>
            <option value="Sem estoque">Sem estoque</option>
          </select>
        </div>

        @if (selected().length > 0) {
          <div class="mb-3 flex items-center justify-between rounded-lg bg-brand-50 px-4 py-2 text-sm dark:bg-brand-500/10">
            <span class="font-medium text-brand-700 dark:text-brand-400">
              {{ selected().length }} {{ selected().length === 1 ? 'insumo selecionado' : 'insumos selecionados' }}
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
                <th class="py-3 pr-4 font-medium">Produto</th>
                <th class="py-3 pr-4 font-medium">Categoria</th>
                <th class="py-3 pr-4 font-medium">Quantidade</th>
                <th class="py-3 pr-4 font-medium">Unidade</th>
                <th class="py-3 pr-4 font-medium">Estoque Mínimo</th>
                <th class="py-3 pr-4 font-medium">Validade</th>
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
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.produto }}</td>
                  <td class="py-3 pr-4">{{ row.categoria }}</td>
                  <td class="py-3 pr-4 font-medium text-heading">{{ row.quantidade }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.unidade }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.estoqueMinimo }}</td>
                  <td class="py-3 pr-4 text-muted">{{ row.validade }}</td>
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
                  <td colspan="9" class="py-8 text-center text-sm text-muted">Nenhum insumo encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </app-card>
    </div>
  `,
})
export class InsumosPageComponent implements OnInit {
  private ui = inject(UiService);

  search = '';
  statusFilter = '';
  selected = signal<string[]>([]);

  filtered = computed(() => {
    return INSUMOS.filter((r) => {
      if (this.search) {
        const term = this.search.toLowerCase();
        if (!r.produto.toLowerCase().includes(term) && !r.categoria.toLowerCase().includes(term)) return false;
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
    this.ui.setPageTitle('Insumos');
  }

  toggleAll() {
    if (this.allSelected()) this.selected.set([]);
    else this.selected.set(this.filtered().map((r) => r.id));
  }

  toggleRow(id: string) {
    this.selected.update((arr) => (arr.includes(id) ? arr.filter((s) => s !== id) : [...arr, id]));
  }

  statusClass(status: string) {
    if (status === 'Em estoque') return 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500';
    if (status === 'Abaixo do mínimo') return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
  }
}
