import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Language, ProductDetails } from '@core/api/models';
import { PageData, PageRecord } from '@core/page-data';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { catchError, forkJoin, map, of } from 'rxjs';
import { DetailsService } from './details.service';

export interface ProductPageData extends PageData {
  product?: ProductDetails;
  languages: Language[];
}

const DETAILS_LINK = '/products/details';
const UNKNOWN_LABEL = '…';

export const productPageResolver: ResolveFn<ProductPageData> = (route) => {
  const detailsService = inject(DetailsService);
  const languages = detailsService.languageList().pipe(map((page) => page.items));
  const id: unknown = route.queryParams['id'];
  if (typeof id !== 'string') {
    const record: PageRecord = { label: 'New product', link: DETAILS_LINK, queryParams: {} };
    return languages.pipe(
      map((items): ProductPageData => ({ record, languages: items })),
      catchError(() => of({ record, languages: [] })),
    );
  }
  const queryParams = { id };
  const unknownProduct = (items: Language[]): ProductPageData => ({
    record: { label: UNKNOWN_LABEL, link: DETAILS_LINK, queryParams },
    languages: items,
  });
  const record = (product: ProductDetails, languageCode: string): PageRecord => ({
    label: product.name[languageCode] ?? UNKNOWN_LABEL,
    link: DETAILS_LINK,
    queryParams,
  });
  return forkJoin([detailsService.product(id), languages]).pipe(
    map(([product, items]): ProductPageData =>
      product
        ? { product, record: record(product, defaultLanguageCode(items)), languages: items }
        : unknownProduct(items),
    ),
    catchError(() => of(unknownProduct([]))),
  );
};
