import { format, parse } from 'date-fns';

const API_TIME_FORMAT = 'HH:mm:ss';
const TIME_OF_DAY_FORMAT = 'HH:mm';

const reformat = (time: string, from: string, to: string) =>
  format(parse(time, from, new Date()), to);

export const toTimeOfDay = (apiTime: string) =>
  reformat(apiTime, API_TIME_FORMAT, TIME_OF_DAY_FORMAT);

export const toApiTime = (timeOfDay: string) =>
  reformat(timeOfDay, TIME_OF_DAY_FORMAT, API_TIME_FORMAT);
