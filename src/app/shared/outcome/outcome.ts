import { WritableSignal, computed, effect } from '@angular/core';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { IconMotion } from '@shared/motion/motion';

export type Outcome = 'succeeded' | 'failed';

export interface OutcomeLook {
  icon: string;
  status: string;
  motion: IconMotion;
  alarm: boolean;
}

const OUTCOME_SHOWN_MS = 1500;

const outcomeLooks: Record<Outcome, OutcomeLook> = {
  succeeded: { icon: OpenngIcons.CHECK, status: 'done', motion: 'icon-pop', alarm: false },
  failed: {
    icon: OpenngIcons.EXCLAMATION_CIRCLE,
    status: 'failed',
    motion: 'icon-pop',
    alarm: true,
  },
};

export const outcomeLook = (
  outcome: WritableSignal<Outcome | undefined>,
  spinning: () => boolean,
) => {
  const look = computed(() => {
    const shown = spinning() ? undefined : outcome();
    return shown ? outcomeLooks[shown] : undefined;
  });
  effect((onCleanup) => {
    if (look()) {
      const timer = setTimeout(() => outcome.set(undefined), OUTCOME_SHOWN_MS);
      onCleanup(() => clearTimeout(timer));
    }
  });
  return look;
};
