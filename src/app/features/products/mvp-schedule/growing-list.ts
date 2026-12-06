import { AbstractControl, FormArray } from '@angular/forms';

export interface GrowingList<C extends AbstractControl> {
  readonly entries: FormArray<C>;
  readonly isEmpty: (entry: C) => boolean;
  readonly newEntry: () => C;
}

export const keepsOneEmptyEntryLast = <C extends AbstractControl>({
  entries,
  isEmpty,
  newEntry,
}: GrowingList<C>) =>
  entries.valueChanges.subscribe(() => {
    const controls = entries.controls as C[];
    const last = controls.at(-1);
    const emptyIndex = controls.findIndex((entry) => entry !== last && isEmpty(entry));
    if (emptyIndex !== -1) {
      entries.removeAt(emptyIndex);
    } else if (!last || !isEmpty(last)) {
      entries.push(newEntry());
    }
  });
