import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ContentLanguage, ProductDetails } from '@core/api/models';
import { catchError, forkJoin, map, of } from 'rxjs';
import { DetailsService } from './details.service';

export interface ProductPageData {
  product?: ProductDetails;
  languages: ContentLanguage[];
}

export const productPageResolver: ResolveFn<ProductPageData> = (route) => {
  const detailsService = inject(DetailsService);
  const languages = detailsService.languageList().pipe(map((page) => page.items));
  const id: unknown = route.queryParams['id'];
  if (typeof id !== 'string') {
    return languages.pipe(
      map((items): ProductPageData => ({ languages: items })),
      catchError(() => of({ languages: [] })),
    );
  }
  return forkJoin([detailsService.product(id), languages]).pipe(
    map(([product, items]): ProductPageData => ({ product, languages: items })),
    catchError(() => of({ languages: [] })),
  );
};
