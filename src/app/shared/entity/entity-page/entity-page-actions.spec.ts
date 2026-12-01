import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ActionService } from '@shared/actions/action.service';
import { registerEntityPageActions } from './entity-page-actions';

const deleteEntities = vi.fn<(ids: string[]) => Promise<void>>();
const afterDelete = vi.fn();

@Component({ template: '' })
class ListPage {
  readonly selectedIds = signal<string[]>([]);

  constructor() {
    registerEntityPageActions({
      entityName: 'product',
      selectedIds: this.selectedIds,
      deleteEntities: () => deleteEntities,
      afterDelete,
    });
  }
}

@Component({ template: '' })
class EditorPage {}

describe('registerEntityPageActions', () => {
  let listPage: ListPage;
  let router: Router;
  let actionService: ActionService;

  beforeEach(async () => {
    deleteEntities.mockReset().mockResolvedValue(undefined);
    afterDelete.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'products',
            children: [
              { path: '', component: ListPage },
              { path: 'editor', component: EditorPage },
            ],
          },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    listPage = await harness.navigateByUrl('/products', ListPage);
    router = TestBed.inject(Router);
    actionService = TestBed.inject(ActionService);
  });

  it('opens an empty editor on Create when nothing is selected', async () => {
    await actionService.actions().create?.run();

    expect(router.url).toBe('/products/editor');
  });

  it('opens copies of the selected records on Create', async () => {
    listPage.selectedIds.set(['1', '2']);

    await actionService.actions().create?.run();

    expect(router.url).toBe('/products/editor?copy=1,2');
  });

  it('disables Edit and Delete while nothing is selected, and Edit opens the selected records', async () => {
    const { edit, delete: remove } = actionService.actions();
    expect(edit?.disabled?.()).toBe(true);
    expect(remove?.disabled?.()).toBe(true);

    listPage.selectedIds.set(['1', '2']);
    expect(edit?.disabled?.()).toBe(false);
    expect(remove?.disabled?.()).toBe(false);

    await edit?.run();
    expect(router.url).toBe('/products/editor?ids=1,2');
  });

  it('deletes the selected records, then runs afterDelete', async () => {
    listPage.selectedIds.set(['1', '2']);

    await actionService.actions().delete?.run();

    expect(deleteEntities).toHaveBeenCalledExactlyOnceWith(['1', '2']);
    expect(afterDelete).toHaveBeenCalledOnce();
  });

  it('does not run afterDelete when Delete fails', async () => {
    listPage.selectedIds.set(['1']);
    deleteEntities.mockRejectedValue(new Error('Conflict'));

    await expect(actionService.actions().delete?.run()).rejects.toThrow('Conflict');

    expect(afterDelete).not.toHaveBeenCalled();
  });
});
