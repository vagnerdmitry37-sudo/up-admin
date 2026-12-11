import { Injectable, computed, inject, signal } from '@angular/core';
import { ProductDetails, ProductStatus } from '@core/api/models';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { InterfaceLanguageService } from '@core/interface-language/interface-language.service';
import { Observable, tap } from 'rxjs';
import { ProductsService } from './products.service';

@Injectable()
export class ProductState {
  private productsService = inject(ProductsService);
  private contentLanguagesState = inject(ContentLanguagesState);
  private interfaceLanguageService = inject(InterfaceLanguageService);
  private product = signal<ProductDetails | undefined>(undefined);

  name = computed(() => {
    const names = this.product()?.name ?? {};
    const defaultCode = this.contentLanguagesState.defaultLanguage()?.code ?? '';
    return names[this.interfaceLanguageService.code()] || names[defaultCode] || '';
  });
  status = computed(() => this.product()?.status);

  load(id: string): Observable<ProductDetails | undefined> {
    if (this.product()?.id !== id) this.product.set(undefined);
    return this.productsService.product(id).pipe(tap((product) => this.product.set(product)));
  }

  async updateStatus(status: ProductStatus): Promise<void> {
    const id = this.product()?.id;
    if (!id) return;
    await this.productsService.updateStatus(id, status);
    this.product.update((product) => (product?.id === id ? { ...product, status } : product));
  }
}
