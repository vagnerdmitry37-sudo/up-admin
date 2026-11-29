# Feature 1: Copy selected records with Create

**Where:** `shared/entity` (`entity-page-actions.ts`, `entity-edit-page`, `entity-tabs`, `entity-form`), the three edit pages and forms, `features/orders/items`

## Behaviour

- On a list page (products, orders, customers) and on the order items list inside an order tab: with records selected, Create opens the editor with one new tab per selected record, prefilled with that record's fields. With nothing selected, Create opens one blank tab as today.
- A copy tab is a new record: its label is `Copy of <label>`, Save is enabled straight away (it differs from the empty defaults) and Save sends it in the `create` request together with other new tabs.
- Copied: the form fields only. Not copied: product images (the gallery starts empty), order items (a copied order shows "Save the order to add items." until saved).
- Create inside the editor still adds a blank tab.

## Implementation

1. **Route:** copies travel as a `copy` query param (`/products/editor?copy=1,2`, items: `/orders/editor/items?order=…&orders=…&copy=…`), bound to a new `copy` input on each edit page and passed to `app-entity-edit-page [copy]`. No path params.
2. **List actions:** `registerEntityPageActions` Create calls `openEditor` with `queryParams: { copy: joinRouteIds(selected) }` when something is selected. `registerOrderItemsActions` Create does the same with `copy`; its `cannotCreate` rule stays (order unsaved or unsaved changes).
3. **Tab model** (`entity-tab-model.ts`): `EntityTab` gets `copyOf: T | undefined`; a new `addCopies(entities)` adds `new-N` tabs labelled `Copy of ${entityLabel(entity)}` with `entity: undefined, copyOf: entity`, showing the first copy. `replace` drops `copyOf` from saved tabs.
4. **Tab context** (`entity-tabs.html` / `EntityTabContext`): add `copyOf: tab.copyOf`.
5. **EntityEditPage:** `copy = input<string>()`; `ngOnInit` loads `ids` and `copy` with `api.get` (both tracked as `get`) and calls `addExisting` / `addCopies`; `addNew` only when neither is set.
6. **EntityForm:** new input `copyOf` (form-shaped value). In the reset effect: when `value` is set, behave as today; otherwise capture `savedValue` from the empty defaults first, then `form.reset(copyOf)`, so the tab counts as changed.
7. **Save URL** (`applySaved` in `entity-edit-page-actions.ts`): set `copy: null` alongside `ids`, so a reload after Save does not copy again.
8. **Feature templates (all mirrors):** the products, orders, customers and order items edit pages take `let-copyOf="copyOf"` and pass `[copyOf]` to their form, which passes it to `<app-entity-form [copyOf]>`. `OrderItemForm` maps it with `toOrderItemFormValue`, like `formValue`. Forms keep treating the tab as new because `entity` is `undefined`.
9. **CLAUDE.md:** describe `copy` next to `ids` (Selected IDs, Edit page logic, List page logic, Order items).

## Edge cases

- A source record was deleted meanwhile: `get` returns fewer records, and only those open (same as `ids`).
- Reload before Save reopens the copies from the server values (as a new tab reopens blank).
- Copied unique fields (for example a customer email, if the API enforces uniqueness) fail on Save with the server's toast; the user edits and saves again.

## Verification

For products, orders, customers and order items, on desktop and on a narrow touch viewport:

1. Select 2 records, press Create: 2 "Copy of …" tabs open with fields filled and Save enabled.
2. Save: two new records appear in the list, the originals are unchanged, and the URL has `ids` and no `copy`.
3. Nothing selected, press Create: one blank tab.
4. A product copy has an empty gallery; an order copy shows the "Save the order to add items." note.
