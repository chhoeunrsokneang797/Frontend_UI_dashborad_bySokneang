import { format } from "date-fns";

export function getOptionFromEnum<T extends Record<string, string | number>>(enumType: T) {
  return Object.entries(enumType)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}

export function formatDate(date: string, dateFormat: string = "dd-MM-yyyy") {
  if (new Date(date).toString() !== "Invalid Date") {
    return format(new Date(date), dateFormat);
  }
  return date;
}

export function createDate(date: Date | string | undefined) {
  if (date == undefined || new Date(date).toString() == "Invalid Date") {
    return "";
  }
  if (typeof date === "string") {
    return formatDate(date, "yyyy-MM-dd");
  }
  return formatDate(date.toISOString(), "yyyy-MM-dd");
}
