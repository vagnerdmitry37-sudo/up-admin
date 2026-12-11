import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ProductDetails } from '@core/api/models';
import { catchError, map, of } from 'rxjs';
import { DetailsService } from './details.service';

export interface ProductPageData {
  product?: ProductDetails;
}

export const productPageResolver: ResolveFn<ProductPageData> = (route) => {
  const id: unknown = route.queryParams['id'];
  if (typeof id !== 'string') return {};
  return inject(DetailsService)
    .product(id)
    .pipe(
      map((product): ProductPageData => ({ product })),
      catchError(() => of({})),
    );
};
