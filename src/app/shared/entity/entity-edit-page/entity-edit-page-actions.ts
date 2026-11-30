import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { navigateUp } from '@core/back-action';
import { EntityUpdate } from '@core/entity-api';
import { EntityName } from '@core/request-tracker/tracked-request';
import { ActionService } from '@shared/actions/action.service';
import { joinRouteIds } from '@shared/route-ids/route-ids';
import { EntityDraft, EntityDrafts } from '../entity-drafts/entity-drafts';
import { EntityTabModel, SavedEntityTab } from '../entity-tabs/entity-tab-model';

export interface EntityEditPageActionsOptions<T extends { id: string }> {
  readonly entityName: EntityName;
  readonly tabModel: EntityTabModel<T>;
  readonly create: (values: object[]) => Promise<readonly T[]>;
  readonly update: (values: EntityUpdate<object>[]) => Promise<readonly T[]>;
}

const isRejected = (result: PromiseSettledResult<unknown>): result is PromiseRejectedResult =>
  result.status === 'rejected';

const valueOf = (draft: EntityDraft) => draft.form.getRawValue() as object;

export function registerEntityEditPageActions<T extends { id: string }>(
  page: EntityEditPageActionsOptions<T>,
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

  const save = async () => {
    const tabs = page.tabModel.tabs();
    const entityIdOf = (draft: EntityDraft) =>
      tabs.find((tab) => tab.id === draft.tabId)?.entity?.id;
    const changed = entityDrafts.changed();
    const created = changed.filter((draft) => !entityIdOf(draft));
    const updated = changed.flatMap((draft) => {
      const id = entityIdOf(draft);
      return id ? [{ draft, id }] : [];
    });

    const [createResult, updateResult] = await Promise.allSettled([
      created.length > 0 ? page.create(created.map(valueOf)) : Promise.resolve([]),
      updated.length > 0
        ? page.update(updated.map(({ draft, id }) => ({ ...valueOf(draft), id })))
        : Promise.resolve([]),
    ]);

    const createdTabs =
      createResult.status === 'fulfilled'
        ? created.flatMap((draft, index): SavedEntityTab<T>[] => {
            const entity = createResult.value[index];
            return entity ? [{ tabId: draft.tabId, entity }] : [];
          })
        : [];
    const updatedTabs =
      updateResult.status === 'fulfilled'
        ? updated.flatMap(({ draft, id }): SavedEntityTab<T>[] => {
            const entity = updateResult.value.find((each) => each.id === id);
            return entity ? [{ tabId: draft.tabId, entity }] : [];
          })
        : [];
    const saved = [...createdTabs, ...updatedTabs];
    if (saved.length > 0) {
      await applySaved(saved);
    }

    const failure = [createResult, updateResult].find(isRejected);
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
