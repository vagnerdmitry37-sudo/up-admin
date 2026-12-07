const TIME_OF_DAY_LENGTH = 5;
const MINUTES_PER_DAY = 24 * 60;
const MINUTE_STEP = 5;

const twoDigits = (number: number) => String(number).padStart(2, '0');

export const toTimeOfDay = (time: string) => time.slice(0, TIME_OF_DAY_LENGTH);

const TIMES_OF_DAY = Array.from({ length: MINUTES_PER_DAY / MINUTE_STEP }, (_, index) => {
  const minutes = index * MINUTE_STEP;
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
});

export const timeOptions = (selectedTimes: string[]) =>
  [...new Set([...TIMES_OF_DAY, ...selectedTimes.map(toTimeOfDay)])]
    .sort()
    .map((time) => ({ label: time, value: time }));
