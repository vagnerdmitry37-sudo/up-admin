import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { RunAction } from '@shared/actions/action.service';
import { ConfirmedAction } from '@shared/actions/confirmed-action/confirmed-action';

@Component({
  selector: 'app-save-action',
  imports: [ConfirmedAction],
  templateUrl: './save-action.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaveAction {
  readonly action = input.required<RunAction>();

  protected readonly label = 'Save';
  protected readonly icon = OpenngIcons.SAVE;
}
