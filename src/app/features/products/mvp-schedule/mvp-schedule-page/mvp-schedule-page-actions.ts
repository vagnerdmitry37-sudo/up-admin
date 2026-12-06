import { inject } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface MvpSchedulePageActionsOptions {
  readonly saveSchedule: () => Promise<unknown>;
}

export const registerMvpSchedulePageActions = (page: MvpSchedulePageActionsOptions) => {
  const entityDrafts = inject(EntityDrafts);

  inject(ActionService).register(() => ({
    save: {
      run: page.saveSchedule,
      request: { entity: 'mvp-schedule', operation: 'save' },
      visible: entityDrafts.canSave,
    },
  }));
};
