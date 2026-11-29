import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { navigateUp } from '@core/back-action';
import { EntityPatch } from '@core/entity-api';
import { EntityName } from '@core/request-tracker/tracked-request';
import { ActionService } from '@shared/actions/action.service';
import { joinRouteIds } from '@shared/route-ids/route-ids';
import { EntityDraft, EntityDrafts } from '../entity-drafts/entity-drafts';
import { EntityTabModel, SavedEntityTab } from '../entity-tabs/entity-tab-model';

export type EntityUpdate<V> = V & { id: string };

export interface EntityEditPageActionsOptions<T extends { id: string }, V> {
  readonly entityName: EntityName;
  readonly tabModel: EntityTabModel<T>;
  readonly create: (values: V[]) => Promise<readonly EntityPatch<T>[]>;
  readonly update: (values: EntityUpdate<V>[]) => Promise<readonly EntityPatch<T>[]>;
}

interface SavedRecord<T> {
  readonly draft: EntityDraft;
  readonly entity: EntityPatch<T>;
}

const isRejected = (result: PromiseSettledResult<unknown>): result is PromiseRejectedResult =>
  result.status === 'rejected';

export function registerEntityEditPageActions<T extends { id: string }, V>(
  page: EntityEditPageActionsOptions<T, V>,
): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);
  const cannotSave = computed(() => !entityDrafts.hasChanges() || !entityDrafts.allChangesValid());

  const closeShownTab = () => {
    page.tabModel.closeShown();
    if (page.tabModel.tabs().length === 0) {
      navigateUp(router, route, true);
    }
  };

  const valueOf = (draft: EntityDraft) => draft.form.getRawValue() as V;

  const applySaved = (saved: readonly SavedEntityTab<T>[]) => {
    page.tabModel.replace(saved);
    const openIds = page.tabModel
      .tabs()
      .filter((tab) => tab.entity)
      .map((tab) => tab.id);
    return router.navigate([], {
      relativeTo: route,
      queryParams: { ids: joinRouteIds(openIds), copy: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };

  const saveParts = async ({ draft, entity }: SavedRecord<T>): Promise<SavedEntityTab<T>> => {
    const changedParts = draft.parts().filter((part) => part.changed());
    const patches = await Promise.all(changedParts.map((part) => part.save(entity.id)));
    return { tabId: draft.tabId, entity: Object.assign({}, entity, ...patches) };
  };

  const save = async () => {
    const tabs = page.tabModel.tabs();
    const changes = entityDrafts.changed().map((draft) => ({
      draft,
      entity: tabs.find((tab) => tab.id === draft.tabId)?.entity,
    }));
    const created = changes.filter(({ entity }) => !entity).map(({ draft }) => draft);
    const updated = changes.flatMap(({ draft, entity }) =>
      entity && draft.formChanged() ? [{ draft, id: entity.id }] : [],
    );
    const partsOnly = changes.flatMap(({ draft, entity }): SavedRecord<T>[] =>
      entity && !draft.formChanged()
        ? [{ draft, entity: { id: entity.id } as EntityPatch<T> }]
        : [],
    );

    const [createResult, updateResult] = await Promise.allSettled([
      created.length > 0 ? page.create(created.map(valueOf)) : Promise.resolve([]),
      updated.length > 0
        ? page.update(updated.map(({ draft, id }) => ({ ...valueOf(draft), id })))
        : Promise.resolve([]),
    ]);

    const savedCreated =
      createResult.status === 'fulfilled'
        ? created.flatMap((draft, index): SavedRecord<T>[] => {
            const entity = createResult.value[index];
            return entity ? [{ draft, entity }] : [];
          })
        : [];
    const savedUpdated =
      updateResult.status === 'fulfilled'
        ? updated.flatMap(({ draft, id }): SavedRecord<T>[] => {
            const entity = updateResult.value.find((each) => each.id === id);
            return entity ? [{ draft, entity }] : [];
          })
        : [];
    const savedRecords = [...savedCreated, ...savedUpdated, ...partsOnly];

    const partResults = await Promise.allSettled(savedRecords.map(saveParts));
    const saved = savedRecords.map((record, index): SavedEntityTab<T> => {
      const result = partResults[index];
      return result?.status === 'fulfilled'
        ? result.value
        : { tabId: record.draft.tabId, entity: record.entity };
    });
    if (saved.length > 0) {
      await applySaved(saved);
    }

    const failure = [createResult, updateResult, ...partResults].find(isRejected);
    if (failure) {
      throw failure.reason;
    }
  };

  inject(ActionService).register(() => ({
    create: { run: page.tabModel.addNew },
    save: {
      run: save,
      disabled: cannotSave,
      request: { entity: page.entityName, operation: 'save' },
    },
    closeTab: { run: closeShownTab },
  }));
}
