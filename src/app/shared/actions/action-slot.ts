import { TextKey } from '@core/interface-language/interface-texts';
import { MenuItem } from '@openng/optimus-ui/api';
import { Action, ActionName, Actions, RunAction } from './action.service';

export interface ActionSlot extends MenuItem {
  name: ActionName;
  label: TextKey;
  icon: string;
  confirmed?: boolean;
  alternatives?: ActionSlot[];
}

export const immediateActionOf = (actions: Actions, slot: ActionSlot): Action | undefined =>
  slot.confirmed ? undefined : (actions[slot.name] ?? undefined);

export const confirmedActionOf = (actions: Actions, slot: ActionSlot): RunAction | undefined => {
  const action = actions[slot.name];
  return slot.confirmed && action && 'run' in action ? action : undefined;
};
