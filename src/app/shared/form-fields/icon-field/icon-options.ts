import { OpenngIcons } from '@openng/optimus-ui/api';

const ICON_CLASS_PREFIX = 'pi pi-';

export interface IconOption {
  value: string;
  label: string;
  icon: string;
}

const iconWords = (name: string) => {
  const words = name.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const iconName = (iconClass: string) => iconClass.slice(ICON_CLASS_PREFIX.length);

export const iconOptions: IconOption[] = Object.values(OpenngIcons)
  .filter((icon): icon is string => typeof icon === 'string' && icon.startsWith(ICON_CLASS_PREFIX))
  .map((icon) => ({ value: iconName(icon), label: iconWords(iconName(icon)), icon }))
  .sort((a, b) => a.label.localeCompare(b.label));

const iconOption = (value: string) => iconOptions.find((option) => option.value === value);

export const iconLabel = (value: string) => iconOption(value)?.label ?? value;

export const iconClass = (value: string) => iconOption(value)?.icon ?? '';
