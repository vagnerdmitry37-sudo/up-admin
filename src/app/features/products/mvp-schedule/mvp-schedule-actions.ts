import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export const registerMvpScheduleActions = (productId: () => string | undefined) => {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);

  const canOpenSchedule = computed(() => Boolean(productId()) && !entityDrafts.hasChanges());

  const scheduleLink = () =>
    router.createUrlTree(['schedule'], {
      relativeTo: route.parent,
      queryParams: { product: productId() },
    });

  inject(ActionService).register(() => ({
    schedule: { link: scheduleLink, visible: canOpenSchedule },
  }));
};
