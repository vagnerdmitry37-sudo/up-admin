import { entityTabModel } from './entity-tab-model';

interface Product {
  id: string;
  name: string;
}

const bike: Product = { id: '1', name: 'Bike' };
const car: Product = { id: '2', name: 'Car' };
const boat: Product = { id: '3', name: 'Boat' };

const createModel = () =>
  entityTabModel<Product>({ entityName: () => 'product', entityLabel: (product) => product.name });

const labelsOf = (model: ReturnType<typeof createModel>) => model.tabs().map((tab) => tab.label);

describe('entityTabModel', () => {
  it('opens each record once and shows the first tab', () => {
    const model = createModel();

    model.addExisting([bike, car]);
    model.addExisting([car, boat]);

    expect(labelsOf(model)).toEqual(['Bike', 'Car', 'Boat']);
    expect(model.shownId()).toBe('1');
  });

  it('numbers new tabs and shows the newest', () => {
    const model = createModel();

    model.addNew();
    model.addNew();

    expect(labelsOf(model)).toEqual(['New product 1', 'New product 2']);
    expect(model.tabs().every((tab) => tab.entity === undefined)).toBe(true);
    expect(model.shownId()).toBe('new-2');
  });

  it('adds copies as new tabs that keep their source and shows the first copy', () => {
    const model = createModel();
    model.addExisting([bike]);

    model.addCopies([bike, car]);

    expect(labelsOf(model)).toEqual(['Bike', '(copy) Bike', '(copy) Car']);
    expect(model.tabs().slice(1)).toEqual([
      expect.objectContaining({ entity: undefined, copyOf: bike }),
      expect.objectContaining({ entity: undefined, copyOf: car }),
    ]);
    expect(model.shownId()).toBe(model.tabs()[1].id);
  });

  it('shows the right neighbour after closing the shown tab, or the left one when it was last', () => {
    const model = createModel();
    model.addExisting([bike, car, boat]);

    model.closeShown();
    expect(model.shownId()).toBe('2');

    model.show('3');
    model.closeShown();
    expect(model.shownId()).toBe('2');
    expect(labelsOf(model)).toEqual(['Car']);
  });

  it('keeps the shown tab when a hidden tab is closed', () => {
    const model = createModel();
    model.addExisting([bike, car, boat]);
    model.show('3');

    model.close('1');

    expect(model.shownId()).toBe('3');
    expect(labelsOf(model)).toEqual(['Car', 'Boat']);
  });

  it('swaps a saved new tab to its record and keeps it shown', () => {
    const model = createModel();
    model.addExisting([bike]);
    model.addCopies([car]);
    const copyTabId = model.shownId()!;

    model.replace([{ tabId: copyTabId, entity: { id: '9', name: 'Car' } }]);

    expect(model.tabs()[1]).toEqual({ id: '9', label: 'Car', entity: { id: '9', name: 'Car' } });
    expect(model.shownId()).toBe('9');
  });
});
