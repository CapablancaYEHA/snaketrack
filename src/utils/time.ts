import dayjs, { Dayjs, OpUnitType, UnitType } from "dayjs";
import "dayjs/locale/ru";
import advancedFormat from "dayjs/plugin/advancedFormat";
import duration from "dayjs/plugin/duration";
import isBetween from "dayjs/plugin/isBetween";
import relativeTime from "dayjs/plugin/relativeTime";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { declWord } from "./other";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);
dayjs.extend(duration);
dayjs.extend(advancedFormat);
dayjs.extend(isBetween);

export function adapterLocale() {
  dayjs.locale("ru");
}

export const getDate = (a: Date | string | Dayjs, parse?: string) => dayjs(a, parse).locale("ru").format("D MMMM YYYY");
export const getDateCustom = (a: Date | string | Dayjs, pattern = "YYYY-MM-DD") => dayjs(a).locale("ru").format(pattern);
export const getDateObj = (a: string | Dayjs) => dayjs(a).locale("ru").valueOf();
export const getDateOfMonth = (a: string | Dayjs | Date) => dayjs(a).locale("ru").date();
export const getIsSame = (a: any, b: any, time: OpUnitType = "day") => dayjs(a).locale("ru").isSame(b, time);
export const getStartOf = (a: string | Dayjs | Date, unit: OpUnitType = "day") => dayjs(a).locale("ru").startOf(unit);
export const getEndOf = (a: string | Dayjs | Date, unit: OpUnitType = "day") => dayjs(a).locale("ru").endOf(unit);

export const getDateShort = (a: string) => dayjs(a).locale("ru").format("D.MM.YY");
export const getDateHours = (a: string) => dayjs(a).locale("ru").format("D MMMM YYYY HH:mm:ss");
export const dateToSupabaseTime = (a: any): string => dayjs(a).locale("ru").format("YYYY-MM-DD HH:mm:ss.SSSZZ");

export const getAge = (a: string, trg: string | Dayjs | undefined = undefined) => {
  const years = dayjs(trg).diff(dayjs(a), "year");
  const months = dayjs(trg).diff(dayjs(a), "month") - years * 12;
  const days = dayjs(trg).diff(dayjs(a).add(years, "year").add(months, "month"), "day");

  return `${years ? `${declWord(years, ["год", "года", "лет"])}` : ""}
  ${months ? `${declWord(months, ["месяц", "месяца", "месяцев"])}` : ""}
  ${days ? `${declWord(days, ["день", "дня", "дней"])}` : ""}`;
};

export const dateTimeDiff = (trg: string | Dayjs, unit: UnitType) => {
  const res = dayjs(trg).diff(dayjs(), unit);
  return res <= 0 ? 0 : res;
};

export const dateDiffDecl = (trg: string | Dayjs) => {
  const res = dayjs(trg).diff(dayjs(), "days");
  const su = Math.abs(res);
  if (su === 1) return "Вчера";
  if (su > 1) return `${declWord(su, ["день", "дня", "дней"])} назад`;
  return "Сегодня";
};

export const dateAddDays = (a: string | Dayjs, days: number) => dayjs(a).add(days, "day");
export const dateAddYears = (a: string | Dayjs, years: number) => dayjs(a).add(years, "year");

export const isOlderThan = (trgDate: string | Dayjs | Date, trg: number, unit: UnitType = "month") => {
  return dayjs().diff(dayjs(trgDate), unit) > trg;
};
export const isYoungerThan = (trgDate: string | Dayjs, trg: number, unit: UnitType = "month") => {
  return dayjs().diff(dayjs(trgDate), unit) < trg;
};

export const isInRange = (targDate: string | Dayjs | Date, range: string[]) => dayjs(targDate).isBetween(range[0], range[1]);

export const isFirstLaterThan = (first: Date | string | Dayjs, second: Date | string | Dayjs, unit: UnitType = "days") => dayjs(first).isAfter(dayjs(second), unit);
