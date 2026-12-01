import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { EntityEditApi } from '@core/entity-api';
import { ActionService } from '@shared/actions/action.service';
import { of } from 'rxjs';
import { EntityForm } from '../entity-form/entity-form';
import { EntityEditPage } from './entity-edit-page';

interface Product {
  id: string;
  name: string;
}

interface ProductFormValue {
  name: string;
}

const savedProducts: Product[] = [
  { id: '1', name: 'Bike' },
  { id: '2', name: 'Car' },
];

const api = {
  get: vi.fn<EntityEditApi<Product, ProductFormValue, Product>['get']>(),
  create: vi.fn<EntityEditApi<Product, ProductFormValue, Product>['create']>(),
  update: vi.fn<EntityEditApi<Product, ProductFormValue, Product>['update']>(),
};

@Component({
  selector: 'app-product-test-form',
  imports: [EntityForm, ReactiveFormsModule],
  template: `
    <app-entity-form [form]="form" [value]="product()" [copyOf]="copyOf()" [tabId]="tabId()">
      <input [formControl]="form.controls.name" />
    </app-entity-form>
  `,
})
class ProductTestForm {
  readonly product = input<Product>();
  readonly copyOf = input<Product>();
  readonly tabId = input.required<string>();
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });
}

@Component({
  imports: [EntityEditPage, ProductTestForm],
  template: `
    <app-entity-edit-page [ids]="ids()" [copy]="copy()" [api]="api" [label]="label">
      <ng-template let-product let-copyOf="copyOf" let-tabId="tabId">
        <app-product-test-form [product]="product" [copyOf]="copyOf" [tabId]="tabId" />
      </ng-template>
    </app-entity-edit-page>
  `,
})
class ProductsEditPage {
  readonly ids = input<string>();
  readonly copy = input<string>();
  protected readonly api = api;
  protected readonly label = (product: Product) => product.name;
}

@Component({ template: '' })
class ProductsPage {}

describe('EntityEditPage', () => {
  let harness: RouterTestingHarness;
  let router: Router;
  let actionService: ActionService;

  const open = async (url: string) => {
    await harness.navigateByUrl(url, ProductsEditPage);
    await harness.fixture.whenStable();
  };

  const tabLabels = () =>
    [...harness.routeNativeElement!.querySelectorAll('.tab-label')].map((label) =>
      label.textContent?.trim(),
    );

  const shownInput = () =>
    harness.routeNativeElement!.querySelector<HTMLInputElement>(
      'p-tabpanel[data-p-active="true"] input',
    )!;

  const typeName = async (name: string) => {
    const nameInput = shownInput();
    nameInput.value = name;
    nameInput.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
  };

  const saveDisabled = () => actionService.actions().save?.disabled?.();

  const runAction = async (run: (() => unknown) | undefined) => {
    await run?.();
    await harness.fixture.whenStable();
  };

  beforeEach(async () => {
    api.get
      .mockReset()
      .mockImplementation((ids) => of(savedProducts.filter((product) => ids.includes(product.id))));
    api.create
      .mockReset()
      .mockImplementation((values) =>
        Promise.resolve(values.map((value, index) => ({ id: `${9 + index}`, ...value }))),
      );
    api.update.mockReset().mockImplementation((values) => Promise.resolve(values));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            {
              path: 'products',
              title: 'Products',
              data: { entity: 'product' },
              children: [
                { path: '', component: ProductsPage },
                { path: 'editor', title: 'Editor', component: ProductsEditPage },
              ],
            },
          ],
          withComponentInputBinding(),
        ),
      ],
    });
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
    actionService = TestBed.inject(ActionService);
  });

  it('opens one empty new tab without ids, with Save disabled', async () => {
    await open('/products/editor');

    expect(tabLabels()).toEqual(['New product 1']);
    expect(shownInput().value).toBe('');
    expect(api.get).not.toHaveBeenCalled();
    expect(saveDisabled()).toBe(true);
  });

  it('loads the records in ids and opens one tab per record', async () => {
    await open('/products/editor?ids=1,2');

    expect(api.get).toHaveBeenCalledExactlyOnceWith(['1', '2']);
    expect(tabLabels()).toEqual(['Bike', 'Car']);
    expect(shownInput().value).toBe('Bike');
  });

  it('enables Save only while the form differs from the saved record and is valid', async () => {
    await open('/products/editor?ids=1');

    await typeName('Bicycle');
    expect(saveDisabled()).toBe(false);

    await typeName('');
    expect(saveDisabled()).toBe(true);

    await typeName('Bike');
    expect(saveDisabled()).toBe(true);
  });

  it('saves new tabs with one create and edited tabs with one update, then shows the saved records', async () => {
    await open('/products/editor?ids=1');
    await typeName('Bicycle');
    await runAction(actionService.actions().create?.run);
    await typeName('Scooter');

    await runAction(actionService.actions().save?.run);

    expect(api.create).toHaveBeenCalledExactlyOnceWith([{ name: 'Scooter' }]);
    expect(api.update).toHaveBeenCalledExactlyOnceWith([{ id: '1', name: 'Bicycle' }]);
    expect(tabLabels()).toEqual(['Bicycle', 'Scooter']);
    expect(router.url).toBe('/products/editor?ids=1,9');
    expect(saveDisabled()).toBe(true);
  });

  it('keeps created records when the update fails, so saving again creates nothing twice', async () => {
    await open('/products/editor?ids=1');
    await typeName('Bicycle');
    await runAction(actionService.actions().create?.run);
    await typeName('Scooter');
    api.update.mockRejectedValueOnce(new Error('Server error'));

    await expect(actionService.actions().save?.run()).rejects.toThrow('Server error');
    await harness.fixture.whenStable();

    expect(tabLabels()).toEqual(['Bike', 'Scooter']);
    expect(router.url).toBe('/products/editor?ids=1,9');
    expect(saveDisabled()).toBe(false);

    await runAction(actionService.actions().save?.run);

    expect(api.create).toHaveBeenCalledOnce();
    expect(api.update).toHaveBeenLastCalledWith([{ id: '1', name: 'Bicycle' }]);
  });

  it('opens copies as changed new tabs that Save creates', async () => {
    await open('/products/editor?copy=2');

    expect(api.get).toHaveBeenCalledExactlyOnceWith(['2']);
    expect(tabLabels()).toEqual(['(copy) Car']);
    expect(shownInput().value).toBe('Car');
    expect(saveDisabled()).toBe(false);

    await runAction(actionService.actions().save?.run);

    expect(api.create).toHaveBeenCalledExactlyOnceWith([{ name: 'Car' }]);
    expect(router.url).toBe('/products/editor?ids=9');
  });

  it('goes back to the list when the last tab is closed', async () => {
    await open('/products/editor?ids=1');

    await runAction(actionService.actions().closeTab?.run);

    expect(router.url).toBe('/products');
  });
});
