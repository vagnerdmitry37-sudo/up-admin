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
    <app-entity-form [form]="form" [value]="product()" [copyOf]="copyOf()">
      <input [formControl]="form.controls.name" />
    </app-entity-form>
  `,
})
class ProductTestForm {
  readonly product = input<Product>();
  readonly copyOf = input<Product>();
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });
}

@Component({
  imports: [EntityEditPage, ProductTestForm],
  template: `
    <app-entity-edit-page [id]="id()" [copy]="copy()" [api]="api">
      <ng-template let-product let-copyOf="copyOf">
        <app-product-test-form [product]="product" [copyOf]="copyOf" />
      </ng-template>
    </app-entity-edit-page>
  `,
})
class ProductsEditPage {
  readonly id = input<string>();
  readonly copy = input<string>();
  protected readonly api = api;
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

  const nameInput = () => harness.routeNativeElement!.querySelector<HTMLInputElement>('input');

  const typeName = async (name: string) => {
    const input = nameInput()!;
    input.value = name;
    input.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
  };

  const saveDisabled = () => actionService.actions().save?.disabled?.();

  const save = async () => {
    await actionService.actions().save?.run();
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

  it('opens an empty form without id, with Save disabled and only Save registered', async () => {
    await open('/products/editor');

    expect(nameInput()!.value).toBe('');
    expect(api.get).not.toHaveBeenCalled();
    expect(saveDisabled()).toBe(true);
    expect(actionService.actions().create).toBeUndefined();
  });

  it('loads the record in id and shows it in the form', async () => {
    await open('/products/editor?id=1');

    expect(api.get).toHaveBeenCalledExactlyOnceWith(['1']);
    expect(nameInput()!.value).toBe('Bike');
  });

  it('enables Save only while the form differs from the saved record and is valid', async () => {
    await open('/products/editor?id=1');

    await typeName('Bicycle');
    expect(saveDisabled()).toBe(false);

    await typeName('');
    expect(saveDisabled()).toBe(true);

    await typeName('Bike');
    expect(saveDisabled()).toBe(true);
  });

  it('creates a new record, then shows it under its new id', async () => {
    await open('/products/editor');
    await typeName('Scooter');

    await save();

    expect(api.create).toHaveBeenCalledExactlyOnceWith([{ name: 'Scooter' }]);
    expect(api.update).not.toHaveBeenCalled();
    expect(router.url).toBe('/products/editor?id=9');
    expect(saveDisabled()).toBe(true);

    await typeName('E-scooter');
    await save();

    expect(api.create).toHaveBeenCalledOnce();
    expect(api.update).toHaveBeenCalledExactlyOnceWith([{ id: '9', name: 'E-scooter' }]);
  });

  it('updates an existing record with its id', async () => {
    await open('/products/editor?id=1');
    await typeName('Bicycle');

    await save();

    expect(api.update).toHaveBeenCalledExactlyOnceWith([{ id: '1', name: 'Bicycle' }]);
    expect(api.create).not.toHaveBeenCalled();
    expect(router.url).toBe('/products/editor?id=1');
    expect(saveDisabled()).toBe(true);
  });

  it('opens a copy as a changed new record that Save creates', async () => {
    await open('/products/editor?copy=2');

    expect(api.get).toHaveBeenCalledExactlyOnceWith(['2']);
    expect(nameInput()!.value).toBe('Car');
    expect(saveDisabled()).toBe(false);

    await save();

    expect(api.create).toHaveBeenCalledExactlyOnceWith([{ name: 'Car' }]);
    expect(router.url).toBe('/products/editor?id=9');
  });
});
