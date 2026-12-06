export { toTimeOfDay } from '../time-of-day';

export type DepartureTimes = (string | null)[];

const ISO_DATE_LENGTH = 10;

export const today = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};

export const toLocalDate = (isoDate: string | null) => {
  if (!isoDate) {
    return null;
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const toIsoDate = (date: Date) =>
  new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    .toISOString()
    .slice(0, ISO_DATE_LENGTH);

export const toOptionalIsoDate = (date: Date | null) => (date ? toIsoDate(date) : null);

export const withEmptyEntry = <T>(entries: T[], empty: T) => [...entries, empty];

export const pickedTimes = (times: DepartureTimes = []) => times.filter((time) => time !== null);
