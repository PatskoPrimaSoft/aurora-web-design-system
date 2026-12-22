import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsCardComponent,
  DsTreeComponent,
  DsButtonComponent,
  DsTreeNodeDirective,
  DsIconComponent,
  DsCheckboxComponent,
  DsSwitchComponent,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { treeSnippets } from './tree-page.snippets';

interface Vehicle {
  code: string;
  name: string;
  status?: string;
  blocked?: boolean;
  items?: Vehicle[];
}

interface Model {
  id: string;
  label: string;
  children?: Model[];
}

interface Permission {
  id: string;
  label: string;
  children?: Permission[];
}

@Component({
  selector: 'aurora-tree-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    AuroraScopeDirective,
    DsCardComponent,
    DsTreeComponent,
    DsButtonComponent,
    DsTreeNodeDirective,
    DsIconComponent,
    DsCheckboxComponent,
    DsSwitchComponent,
  ],
  templateUrl: './tree-page.component.html',
  styleUrl: './tree-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreePageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = treeSnippets;

  protected readonly folders = [
    {
      id: 1,
      label: 'Отчёты',
      children: [
        {
          id: 2,
          label: 'За месяц',
          children: [
            { id: 3, label: 'Расход топлива' },
            { id: 4, label: 'Пробег' },
          ],
        },
        { id: 5, label: 'Посещения геозон' },
      ],
    },
    {
      id: 6,
      label: 'Маршруты',
      children: [
        { id: 7, label: 'Минск — Брест' },
        { id: 8, label: 'Минск — Витебск' },
      ],
    },
    { id: 9, label: 'Архив', disabled: true, children: [{ id: 10, label: 'Прошлый год' }] },
  ];
  protected readonly opened = signal('');

  protected readonly vehicles = [
    {
      id: 1,
      label: 'Минск',
      children: [
        {
          id: 2,
          label: 'Грузовые',
          children: [
            { id: 3, label: 'МАЗ 5440' },
            { id: 4, label: 'Volvo FH16' },
          ],
        },
        { id: 5, label: 'Сервисный фургон' },
      ],
    },
    { id: 6, label: 'Брест', children: [{ id: 7, label: 'Scania R450' }] },
  ];
  protected readonly expanded = signal<ReadonlySet<number>>(new Set([1]));

  protected readonly groups = signal<ReadonlySet<string>>(new Set(['north']));
  protected readonly viewed = signal('');
  protected readonly keyOf = (item: Vehicle) => item.code;
  protected readonly nameOf = (item: Vehicle) => item.name;
  protected readonly childrenOf = (item: Vehicle) => item.items;
  protected readonly isBlocked = (item: Vehicle) => !!item.blocked;
  protected readonly objects = signal<Vehicle[]>([
    {
      code: 'north',
      name: 'Северный парк',
      items: [
        { code: 'a', name: 'МАЗ 5440', status: 'В движении · 65 км/ч' },
        { code: 'b', name: 'Volvo FH16', status: 'Стоянка · 15 мин' },
        { code: 'c', name: 'Scania R450', status: 'Нет доступа', blocked: true },
      ],
    },
  ]);

  protected update(): void {
    this.objects.update((groups) =>
      groups.map((group) => ({
        ...group,
        items: group.items?.map((item) =>
          item.code === 'a'
            ? {
                ...item,
                status: item.status === 'Остановка' ? 'В движении · 65 км/ч' : 'Остановка',
              }
            : { ...item },
        ),
      })),
    );
  }

  protected readonly brands: Model[] = [
    {
      id: 'maz',
      label: 'МАЗ',
      children: [
        { id: '5440', label: 'МАЗ 5440' },
        { id: '6430', label: 'МАЗ 6430' },
      ],
    },
    {
      id: 'volvo',
      label: 'Volvo',
      children: [
        { id: 'fh', label: 'Volvo FH16' },
        { id: 'fm', label: 'Volvo FM' },
      ],
    },
  ];
  protected readonly brandKeys = signal<ReadonlySet<string>>(new Set(['maz']));
  protected readonly selected = signal(new Set(['5440']));

  protected countSelected(models: Model[]): number {
    return models.filter((model) => this.selected().has(model.id)).length;
  }

  protected select(models: Model[], checked: boolean): void {
    const keys = new Set(this.selected());
    for (const model of models) {
      if (checked) keys.add(model.id);
      else keys.delete(model.id);
    }
    this.selected.set(keys);
  }

  protected readonly permissions: Permission[] = [
    {
      id: 'monitoring',
      label: 'Мониторинг',
      children: [
        { id: 'view', label: 'Просмотр объектов' },
        { id: 'edit', label: 'Изменение объектов' },
      ],
    },
  ];
  protected readonly allowed = signal(new Set(['monitoring', 'view']));

  protected setPermission(id: string, value: boolean): void {
    const keys = new Set(this.allowed());
    if (value) keys.add(id);
    else if (id === 'monitoring') keys.clear();
    else keys.delete(id);
    this.allowed.set(keys);
  }
}
