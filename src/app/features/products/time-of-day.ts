const TIME_OF_DAY_LENGTH = 5;

export const toTimeOfDay = (time: string | null) => time?.slice(0, TIME_OF_DAY_LENGTH) ?? null;
