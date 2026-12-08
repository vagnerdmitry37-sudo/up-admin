import { computed, inject } from '@angular/core';
import { Params, Router } from '@angular/router';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { ActionService } from './action.service';

export type NavigationActionName = 'details' | 'plan' | 'schedule';

export const registerNavigationAction = (
  name: NavigationActionName,
  url: string,
  queryParams: () => Params | null,
) => {
  const router = inject(Router);
  const entityDrafts = inject(EntityDrafts, { optional: true });

  const canOpen = computed(() => queryParams() !== null && !(entityDrafts?.hasChanges() ?? false));

  const link = () => {
    const params = queryParams();
    return params ? router.createUrlTree([url], { queryParams: params }) : null;
  };

  inject(ActionService).register(() => ({ [name]: { link, visible: canOpen } }));
};
