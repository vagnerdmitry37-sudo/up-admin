import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ActionService } from '@shared/actions/action.service';
import { registerEntityListActions } from './entity-list-actions';

const deleteEntities = vi.fn<(ids: string[]) => Promise<void>>();
const afterDelete = vi.fn();

@Component({ template: '' })
class ListPage {
  selectedId = signal<string | undefined>(undefined);

  constructor() {
    registerEntityListActions({
      selectedId: this.selectedId,
      editorQueryParams: () => ({}),
      editorLink: () => undefined,
      canOpenEditor: () => true,
      deleteEntities: () => deleteEntities,
      afterDelete,
    });
  }
}

@Component({ template: '' })
class EditorPage {}

describe('registerEntityListActions', () => {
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

  const linkOf = (name: 'create' | 'edit') => {
    const action = actionService.actions()[name];
    const link = action && 'link' in action ? action.link() : undefined;
    return link ? router.serializeUrl(link) : link;
  };

  it('links Create to an empty editor when nothing is selected', () => {
    expect(linkOf('create')).toBe('/products/editor');
  });

  it('links Create to a copy of the selected record', () => {
    listPage.selectedId.set('1');

    expect(linkOf('create')).toBe('/products/editor?copy=1');
  });

  it('hides Edit and Delete while nothing is selected, and links Edit to the selected record', () => {
    expect(actionService.actions().edit).toBeNull();
    expect(actionService.actions().delete).toBeNull();

    listPage.selectedId.set('1');
    expect(actionService.actions().delete).toBeTruthy();
    expect(linkOf('edit')).toBe('/products/editor?id=1');
  });

  it('deletes the selected record, then runs afterDelete', async () => {
    listPage.selectedId.set('2');

    await actionService.actions().delete?.run();

    expect(deleteEntities).toHaveBeenCalledExactlyOnceWith(['2']);
    expect(afterDelete).toHaveBeenCalledOnce();
  });

  it('does not run afterDelete when Delete fails', async () => {
    listPage.selectedId.set('1');
    deleteEntities.mockRejectedValue(new Error('Conflict'));

    await expect(actionService.actions().delete?.run()).rejects.toThrow('Conflict');

    expect(afterDelete).not.toHaveBeenCalled();
  });
});
