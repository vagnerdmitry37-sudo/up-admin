import { OpenngIcons } from '@openng/optimus-ui/api';

const ICON_CLASS_PREFIX = 'pi pi-';

export interface PlanIconOption {
  value: string;
  label: string;
  icon: string;
}

const iconLabel = (name: string) => {
  const words = name.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const planIconOptions: PlanIconOption[] = Object.values(OpenngIcons)
  .filter((icon): icon is string => typeof icon === 'string' && icon.startsWith(ICON_CLASS_PREFIX))
  .map((icon) => {
    const name = icon.slice(ICON_CLASS_PREFIX.length);
    return { value: name, label: iconLabel(name), icon };
  })
  .sort((a, b) => a.label.localeCompare(b.label));

export const defaultPlanIcon = OpenngIcons.CIRCLE.slice(ICON_CLASS_PREFIX.length);

const planIconOption = (value: string) => planIconOptions.find((option) => option.value === value);

export const planIconLabel = (value: string) => planIconOption(value)?.label ?? value;

export const planIconClass = (value: string) => planIconOption(value)?.icon ?? '';
