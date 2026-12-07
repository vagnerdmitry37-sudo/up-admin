import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { ToggleSwitch } from '@openng/optimus-ui/toggleswitch';
import { startWith, switchMap } from 'rxjs';
import { FormField, formFieldHost } from '../form-field';
import { Message } from '@openng/optimus-ui/message';

export interface SelectButtonOption<Value> {
  value: Value;
  label: string;
}

@Component({
  selector: 'app-select-button-field',
  imports: [FormsModule, ReactiveFormsModule, SelectButton, ToggleSwitch, Message],
  hostDirectives: [formFieldHost],
  templateUrl: './select-button-field.html',
  styleUrl: './select-button-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectButtonField<Value> {
  readonly options = input.required<SelectButtonOption<Value>[]>();
  readonly allLabel = input('');

  protected readonly field = inject(FormField);
  protected readonly allToggleId = `${this.field.inputId}-all`;

  private readonly control = computed(() => this.field.control() as FormControl<Value[] | null>);
  private readonly selected = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: null },
  );
  protected readonly allSelected = computed(() => {
    const selected = this.selected() ?? [];
    return this.options().every((option) => selected.includes(option.value));
  });

  protected readonly selectAll = (all: boolean) => {
    const control = this.control();
    control.setValue(all ? this.options().map((option) => option.value) : []);
    control.markAsDirty();
    control.markAsTouched();
  };
}
