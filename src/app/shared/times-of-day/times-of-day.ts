const MINUTES_PER_DAY = 24 * 60;
const STEP_MINUTES = 5;

const twoDigits = (value: number) => String(value).padStart(2, '0');

export const TIMES_OF_DAY = Array.from({ length: MINUTES_PER_DAY / STEP_MINUTES }, (_, index) => {
  const minutes = index * STEP_MINUTES;
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
});
