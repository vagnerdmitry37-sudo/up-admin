import { inject, provideEnvironmentInitializer } from '@angular/core';
import { Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { productPage } from './product-page';

export const provideProductsEditorActions = () =>
  provideEnvironmentInitializer(() => {
    const router = inject(Router);
    const currentProductPage = productPage();
    const linkTo = (page: string, id: string) => () =>
      router.createUrlTree(['/products', page], { queryParams: { id } });

    inject(ActionService).register(() => {
      const id = currentProductPage()?.id;
      if (!id) return;
      return {
        details: { link: linkTo('details', id) },
        plan: { link: linkTo('plan-steps', id) },
        schedule: { link: linkTo('schedule', id) },
      };
    });
  });
