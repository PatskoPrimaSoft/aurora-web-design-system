import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const treeSnippets = {
  basic: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTreeComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-tree-basic',
  imports: [DsTreeComponent],
  template: \`
    <ds-tree aria-label="Документы" [nodes]="folders" (nodeClick)="opened.set($event.label)" />
    <p role="status">{{ opened() ? 'Открыто — ' + opened() : 'Выберите папку или документ' }}</p>
  \`,
})
export class TreeBasicExample {
  readonly folders = [
    { id: 1, label: 'Отчёты', children: [
      { id: 2, label: 'За месяц', children: [
        { id: 3, label: 'Расход топлива' },
        { id: 4, label: 'Пробег' },
      ] },
      { id: 5, label: 'Посещения геозон' },
    ] },
    { id: 6, label: 'Маршруты', children: [
      { id: 7, label: 'Минск — Брест' },
      { id: 8, label: 'Минск — Витебск' },
    ] },
    { id: 9, label: 'Архив', disabled: true, children: [{ id: 10, label: 'Прошлый год' }] },
  ];
  readonly opened = signal('');
}`,
  },
  control: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTreeComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-tree-control',
  imports: [DsTreeComponent, DsButtonComponent],
  template: \`
    <div class="actions">
      <button type="button" dsButton (click)="fleet.expand(3)">Показать МАЗ</button>
      <button type="button" dsButton tone="secondary" (click)="fleet.expandAll()">Раскрыть всё</button>
      <button type="button" dsButton tone="secondary" (click)="fleet.collapseAll()">Свернуть всё</button>
    </div>
    <ds-tree #fleet aria-label="Автопарк" [nodes]="vehicles" [(expandedKeys)]="expanded" />
    <p role="status">Раскрыто веток — {{ expanded().size }}</p>
  \`,
  styles: \`
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
      margin-bottom: var(--ds-gap-md);
    }
  \`,
})
export class TreeControlExample {
  readonly vehicles = [
    { id: 1, label: 'Минск', children: [
      { id: 2, label: 'Грузовые', children: [
        { id: 3, label: 'МАЗ 5440' },
        { id: 4, label: 'Volvo FH16' },
      ] },
      { id: 5, label: 'Сервисный фургон' },
    ] },
    { id: 6, label: 'Брест', children: [{ id: 7, label: 'Scania R450' }] },
  ];
  readonly expanded = signal<ReadonlySet<number>>(new Set([1]));
}`,
  },
  custom: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTreeComponent, DsTreeNodeDirective, DsIconComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

interface Vehicle {
  code: string;
  name: string;
  status?: string;
  blocked?: boolean;
  items?: Vehicle[];
}

@Component({
  selector: 'app-tree-custom',
  imports: [DsTreeComponent, DsTreeNodeDirective, DsIconComponent, DsButtonComponent],
  template: \`
    <ds-tree aria-label="Объекты на карте" [nodes]="objects()" [(expandedKeys)]="groups"
      [keyAccessor]="keyOf" [labelAccessor]="nameOf" [childrenAccessor]="childrenOf"
      [disabledAccessor]="isBlocked" (nodeClick)="viewed.set($event.name)">
      <ng-template [dsTreeNode]="objects()" let-item let-branch="hasChildren" let-open="expanded">
        <div class="vehicle">
          <span>
            {{ item.name }}
            @if (item.status) { <span class="detail">{{ item.status }}</span> }
          </span>
          <ds-icon [name]="branch ? (open ? 'folder_open' : 'folder') : 'local_shipping'" />
        </div>
      </ng-template>
    </ds-tree>
    <p role="status">{{ viewed() ? 'На карте — ' + viewed() : 'Выберите объект для просмотра' }}</p>
    <button type="button" dsButton tone="secondary" (click)="update()">Обновить данные</button>
  \`,
  styles: \`
    .vehicle {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ds-gap-sm);
    }

    .detail {
      display: block;
      font: var(--ds-type-caption);
      color: var(--ds-fg-muted);
    }

    p + button {
      margin-top: var(--ds-gap-sm);
    }
  \`,
})
export class TreeCustomExample {
  readonly groups = signal<ReadonlySet<string>>(new Set(['north']));
  readonly viewed = signal('');
  readonly keyOf = (item: Vehicle) => item.code;
  readonly nameOf = (item: Vehicle) => item.name;
  readonly childrenOf = (item: Vehicle) => item.items;
  readonly isBlocked = (item: Vehicle) => !!item.blocked;
  readonly objects = signal<Vehicle[]>([
    { code: 'north', name: 'Северный парк', items: [
      { code: 'a', name: 'МАЗ 5440', status: 'В движении · 65 км/ч' },
      { code: 'b', name: 'Volvo FH16', status: 'Стоянка · 15 мин' },
      { code: 'c', name: 'Scania R450', status: 'Нет доступа', blocked: true },
    ] },
  ]);

  update(): void {
    this.objects.update(groups => groups.map(group => ({
      ...group,
      items: group.items?.map(item => item.code === 'a'
        ? { ...item, status: item.status === 'Остановка' ? 'В движении · 65 км/ч' : 'Остановка' }
        : { ...item }),
    })));
  }
}`,
  },
  selection: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTreeComponent, DsTreeNodeDirective, DsCheckboxComponent } from '@primasoftllc/design-system/angular';

interface Model {
  id: string;
  label: string;
  children?: Model[];
}

@Component({
  selector: 'app-tree-selection',
  imports: [DsTreeComponent, DsTreeNodeDirective, DsCheckboxComponent],
  template: \`
    <ds-tree aria-label="Модели" [nodes]="brands" [(expandedKeys)]="brandKeys">
      <ng-template [dsTreeNode]="brands" let-item>
        @let models = item.children ?? [item];
        @let count = countSelected(models);
        <ds-checkbox [label]="item.label"
          [checked]="count === models.length"
          [indeterminate]="count > 0 && count < models.length"
          (checkedChange)="select(models, $event)" />
      </ng-template>
    </ds-tree>
    <p role="status">Выбрано моделей — {{ selected().size }}</p>
  \`,
})
export class TreeSelectionExample {
  readonly brands: Model[] = [
    { id: 'maz', label: 'МАЗ', children: [
      { id: '5440', label: 'МАЗ 5440' },
      { id: '6430', label: 'МАЗ 6430' },
    ] },
    { id: 'volvo', label: 'Volvo', children: [
      { id: 'fh', label: 'Volvo FH16' },
      { id: 'fm', label: 'Volvo FM' },
    ] },
  ];
  readonly brandKeys = signal<ReadonlySet<string>>(new Set(['maz']));
  readonly selected = signal(new Set(['5440']));

  countSelected(models: Model[]): number {
    return models.filter(model => this.selected().has(model.id)).length;
  }

  select(models: Model[], checked: boolean): void {
    const keys = new Set(this.selected());
    for (const model of models) {
      if (checked) keys.add(model.id);
      else keys.delete(model.id);
    }
    this.selected.set(keys);
  }
}`,
  },
  permissions: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTreeComponent, DsTreeNodeDirective, DsSwitchComponent } from '@primasoftllc/design-system/angular';

interface Permission {
  id: string;
  label: string;
  children?: Permission[];
}

@Component({
  selector: 'app-tree-permissions',
  imports: [DsTreeComponent, DsTreeNodeDirective, DsSwitchComponent],
  template: \`
    <ds-tree aria-label="Права пользователя" [nodes]="permissions" [expandable]="false">
      <ng-template [dsTreeNode]="permissions" let-item let-level="level">
        <ds-switch [label]="item.label" [checked]="allowed().has(item.id)"
          [disabled]="level > 0 && !allowed().has('monitoring')"
          (checkedChange)="setPermission(item.id, $event)" />
      </ng-template>
    </ds-tree>
  \`,
})
export class TreePermissionsExample {
  readonly permissions: Permission[] = [
    { id: 'monitoring', label: 'Мониторинг', children: [
      { id: 'view', label: 'Просмотр объектов' },
      { id: 'edit', label: 'Изменение объектов' },
    ] },
  ];
  readonly allowed = signal(new Set(['monitoring', 'view']));

  setPermission(id: string, value: boolean): void {
    const keys = new Set(this.allowed());
    if (value) keys.add(id);
    else if (id === 'monitoring') keys.clear();
    else keys.delete(id);
    this.allowed.set(keys);
  }
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsTreeComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-tree-usage',
  imports: [DsTreeComponent],
  template: \`
    <ds-tree aria-label="Каталог" [nodes]="nodes" />
  \`,
})
export class TreeUsageExample {
  readonly nodes = [
    { id: 1, label: 'Документы', children: [{ id: 2, label: 'Отчёты' }] },
  ];
}`,
  },
} as const satisfies Record<string, CodeSnippet>;
