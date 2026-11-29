import { Signal, computed, signal } from '@angular/core';
import { EntityPatch } from '@core/entity-api';
import { EntityTab } from './entity-tabs';

export interface EntityTabModelOptions<T> {
  entityName: () => string;
  entityLabel: (entity: T) => string;
}

export interface EntityTabModel<T> {
  tabs: Signal<readonly EntityTab<T>[]>;
  shownId: Signal<string | undefined>;
  show: (id: string) => void;
  addExisting: (entities: readonly T[]) => void;
  addNew: () => void;
  addCopies: (entities: readonly T[]) => void;
  close: (id: string) => void;
  closeShown: () => void;
  replace: (saved: readonly SavedEntityTab<T>[]) => void;
}

export interface SavedEntityTab<T> {
  tabId: string;
  entity: EntityPatch<T>;
}

export const entityTabModel = <T extends { id: string }>({
  entityName,
  entityLabel,
}: EntityTabModelOptions<T>): EntityTabModel<T> => {
  const tabs = signal<readonly EntityTab<T>[]>([]);
  const activeId = signal<string | undefined>(undefined);
  let newTabCount = 0;

  const shownId = computed(() => {
    const current = tabs();
    const active = activeId();
    return current.some((tab) => tab.id === active) ? active : current[0]?.id;
  });

  const show = (id: string) => activeId.set(id);

  const addExisting = (entities: readonly T[]) =>
    tabs.update((current) => [
      ...current,
      ...entities
        .filter((entity) => !current.some((tab) => tab.id === entity.id))
        .map((entity) => ({ id: entity.id, label: entityLabel(entity), entity })),
    ]);

  const addNew = () => {
    newTabCount += 1;
    const id = `new-${newTabCount}`;
    tabs.update((current) => [
      ...current,
      { id, label: `New ${entityName()} ${newTabCount}`, entity: undefined },
    ]);
    activeId.set(id);
  };

  const addCopies = (entities: readonly T[]) => {
    const copies = entities.map((entity) => {
      newTabCount += 1;
      return {
        id: `new-${newTabCount}`,
        label: `(copy) ${entityLabel(entity)}`,
        entity: undefined,
        copyOf: entity,
      };
    });
    tabs.update((current) => [...current, ...copies]);
    if (copies[0]) {
      activeId.set(copies[0].id);
    }
  };

  const close = (id: string) => {
    const current = tabs();
    const closedIndex = current.findIndex((tab) => tab.id === id);
    if (closedIndex === -1) {
      return;
    }
    const remaining = current.filter((tab) => tab.id !== id);
    if (shownId() === id) {
      activeId.set((remaining[closedIndex] ?? remaining[closedIndex - 1])?.id);
    }
    tabs.set(remaining);
  };

  const closeShown = () => {
    const id = shownId();
    if (id !== undefined) {
      close(id);
    }
  };

  const replace = (saved: readonly SavedEntityTab<T>[]) => {
    const shownBefore = shownId();
    const savedEntityOf = (tabId: string | undefined) =>
      saved.find((each) => each.tabId === tabId)?.entity;
    tabs.update((current) =>
      current.map((tab) => {
        const saved = savedEntityOf(tab.id);
        if (!saved) {
          return tab;
        }
        const entity = { ...tab.entity, ...saved } as T;
        return { id: entity.id, label: entityLabel(entity), entity };
      }),
    );
    const shownEntity = savedEntityOf(shownBefore);
    if (shownEntity) {
      activeId.set(shownEntity.id);
    }
  };

  return {
    tabs: tabs.asReadonly(),
    shownId,
    show,
    addExisting,
    addNew,
    addCopies,
    close,
    closeShown,
    replace,
  };
};
