import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { SpeedMenu } from '@shared/speed-menu/speed-menu';
import { ActionService } from '@shared/actions/action.service';
import { ActionSlot, confirmedActionOf, immediateActionOf } from '@shared/actions/action-slot';
import { ConfirmedAction } from '@shared/actions/confirmed-action/confirmed-action';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';

@Component({
  selector: 'app-action-menu',
  imports: [SpeedMenu, ImmediateAction, ConfirmedAction],
  templateUrl: './action-menu.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionMenu {
  protected readonly actions = inject(ActionService).actions;

  protected readonly openIcon = OpenngIcons.PLUS;
  protected readonly closeIcon = OpenngIcons.TIMES;
  protected readonly actionsVisible = signal(true);

  protected readonly slots: ActionSlot[] = [
    { name: 'create', label: 'Create', icon: OpenngIcons.PLUS },
    { name: 'edit', label: 'Edit', icon: OpenngIcons.PENCIL },
    { name: 'save', label: 'Save', icon: OpenngIcons.SAVE, confirmed: true },
    { name: 'delete', label: 'Delete', icon: OpenngIcons.TRASH, confirmed: true },
  ];

  immediateAction = (slot: ActionSlot) => immediateActionOf(this.actions(), slot);
  confirmedAction = (slot: ActionSlot) => confirmedActionOf(this.actions(), slot);

  protected readonly toggle = () => this.actionsVisible.update((visible) => !visible);
}
