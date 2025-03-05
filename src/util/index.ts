import { ActiveStatus } from "../enums/activeStatus";
import { format } from "date-fns";
import { CategoryType } from "../enums/categoryType";
import { ProductType } from "../enums/productType";

export function getStatusOptions() {
  return Object.entries(ActiveStatus)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}

export function getCategoyLevelOptions() {
  return Object.entries(CategoryType)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}
export function getPayentTypeOptions() {
  return Object.entries(PaymentType)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}

export function getProductTypeOptions() {
  return Object.entries(ProductType)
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
