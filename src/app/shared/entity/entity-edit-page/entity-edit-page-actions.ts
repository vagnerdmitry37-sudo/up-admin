import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { EntityTabModel } from '../entity-tabs/entity-tab-model';

export interface EntityEditPageActionsOptions<T> {
  readonly tabModel: EntityTabModel<T>;
}

export function registerEntityEditPageActions<T>(page: EntityEditPageActionsOptions<T>): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);

  const closeShownTab = () => {
    page.tabModel.closeShown();
    if (page.tabModel.tabs().length === 0) {
      router.navigate(['..'], { relativeTo: route, replaceUrl: true });
    }
  };

  inject(ActionService).register(() => ({
    create: { run: page.tabModel.addNew },
    closeTab: { run: closeShownTab },
  }));
}
