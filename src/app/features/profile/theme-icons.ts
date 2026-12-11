import { Theme } from '@core/api/models';
import { OpenngIcons } from '@openng/optimus-ui/api';

export const themeIcons: Record<Theme, string> = {
  Light: OpenngIcons.SUN,
  Dark: OpenngIcons.MOON,
  System: OpenngIcons.DESKTOP,
};
