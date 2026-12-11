import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ProductPageData } from './details/product-page-data';
import { ProductState } from './product-state.service';

export const productPageResolver: ResolveFn<ProductPageData> = (route) => {
  const id: unknown = route.queryParams['id'];
  if (typeof id !== 'string') return {};
  return inject(ProductState)
    .load(id)
    .pipe(
      map((product): ProductPageData => ({ product })),
      catchError(() => of({})),
    );
};
