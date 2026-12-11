import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { SpeedMenu } from '@shared/speed-menu/speed-menu';
import { ActionName, ActionService, Actions, RunAction } from '@shared/actions/action.service';
import { ActionSlot, confirmedActionOf, immediateActionOf } from '@shared/actions/action-slot';
import { ConfirmedAction } from '@shared/actions/confirmed-action/confirmed-action';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';

const withAlternatives = (slot: ActionSlot): ActionSlot[] => [slot, ...(slot.alternatives ?? [])];

@Component({
  selector: 'app-action-menu',
  imports: [TranslocoPipe, SpeedMenu, ImmediateAction, ConfirmedAction],
  styleUrl: './action-menu.scss',
  templateUrl: './action-menu.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionMenu {
  actions = inject(ActionService).actions;

  openIcon = OpenngIcons.PLUS;
  closeIcon = OpenngIcons.TIMES;
  actionsVisible = signal(true);

  slots: ActionSlot[] = [
    {
      name: 'create',
      label: 'actions.create',
      icon: OpenngIcons.PLUS,
      alternatives: [{ name: 'copy', label: 'actions.copy', icon: OpenngIcons.COPY }],
    },
    { name: 'edit', label: 'actions.edit', icon: OpenngIcons.PENCIL },
    { name: 'save', label: 'actions.save', icon: OpenngIcons.SAVE, confirmed: true },
    { name: 'delete', label: 'actions.delete', icon: OpenngIcons.TRASH, confirmed: true },
  ];

  immediateAction = (slot: ActionSlot) => immediateActionOf(this.actions(), slot);
  private busySlots = signal<ReadonlySet<ActionName>>(new Set());

  private confirmedActions = linkedSignal<Actions, Partial<Record<ActionName, RunAction>>>({
    source: this.actions,
    computation: (actions, previous) =>
      Object.fromEntries(
        this.slots
          .flatMap(withAlternatives)
          .map((slot) => [
            slot.name,
            confirmedActionOf(actions, slot) ??
              (this.busySlots().has(slot.name) ? previous?.value[slot.name] : undefined),
          ]),
      ),
  });

  confirmedAction = (slot: ActionSlot) => this.confirmedActions()[slot.name];

  hasActions = computed(() =>
    this.slots
      .flatMap(withAlternatives)
      .some((slot) => this.confirmedAction(slot) ?? this.immediateAction(slot)),
  );

  shownSlot = (slot: ActionSlot) =>
    [...(slot.alternatives ?? []), slot].find(
      (candidate) => this.confirmedAction(candidate) ?? this.immediateAction(candidate),
    ) ?? slot;

  setBusy = ({ name }: ActionSlot, busy: boolean) =>
    this.busySlots.update((slots) =>
      busy ? new Set([...slots, name]) : new Set([...slots].filter((slot) => slot !== name)),
    );

  toggle = () => this.actionsVisible.update((visible) => !visible);
}
