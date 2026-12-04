import { OpenngIcons } from '@openng/optimus-ui/api';

const ICON_CLASS_PREFIX = 'pi pi-';

export interface PlanStepIconOption {
  value: string;
  label: string;
  icon: string;
}

const iconLabel = (name: string) => {
  const words = name.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const planStepIconOptions: PlanStepIconOption[] = Object.values(OpenngIcons)
  .filter((icon): icon is string => typeof icon === 'string' && icon.startsWith(ICON_CLASS_PREFIX))
  .map((icon) => {
    const name = icon.slice(ICON_CLASS_PREFIX.length);
    return { value: name, label: iconLabel(name), icon };
  })
  .sort((a, b) => a.label.localeCompare(b.label));

export const defaultPlanStepIcon = OpenngIcons.CIRCLE.slice(ICON_CLASS_PREFIX.length);

const planStepIconOption = (value: string) =>
  planStepIconOptions.find((option) => option.value === value);

export const planStepIconLabel = (value: string) => planStepIconOption(value)?.label ?? value;

export const planStepIconClass = (value: string) => planStepIconOption(value)?.icon ?? '';
