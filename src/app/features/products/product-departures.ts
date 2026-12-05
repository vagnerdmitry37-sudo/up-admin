import { DayOfWeek, ProductDepartureRequest, ProductDetails } from '@core/api/models';
import { toTimeOfDay } from './time-of-day';

export type DayStartTimes = Partial<Record<DayOfWeek, string | null>>;

export const toDayStartTimes = (departures: ProductDetails['departures']): DayStartTimes =>
  Object.fromEntries(
    departures.map((departure) => [departure.day, toTimeOfDay(departure.startTime)]),
  );

export const toDepartureRequests = (
  days: DayOfWeek[],
  startTimes: DayStartTimes,
): ProductDepartureRequest[] => days.map((day) => ({ day, startTime: startTimes[day] ?? null }));

export const followSelectedDays = (
  previousDays: DayOfWeek[],
  days: DayOfWeek[],
  startTimes: DayStartTimes,
): DayStartTimes => {
  const firstStartTime = days.map((day) => startTimes[day]).find(Boolean) ?? null;
  return Object.fromEntries(
    (Object.keys(startTimes) as DayOfWeek[]).map((day) => {
      if (!days.includes(day)) {
        return [day, null];
      }
      if (previousDays.includes(day)) {
        return [day, startTimes[day] ?? null];
      }
      return [day, startTimes[day] ?? firstStartTime];
    }),
  );
};
