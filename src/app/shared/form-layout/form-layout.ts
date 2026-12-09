import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-layout',
  imports: [ReactiveFormsModule],
  template: `
    <form class="form" [formGroup]="form()" novalidate>
      <ng-content />
    </form>
  `,
  styleUrl: './form-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormLayout {
  form = input.required<FormGroup>();
}
