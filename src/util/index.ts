import { ActiveStatus } from "../enums/activeStatus";

export function getStatusOptions() {
  return Object.entries(ActiveStatus)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}

export function getCategoyLevelOptions() {
  return [
    {
      label: "Main Category",
      value: 1,
    },
    {
      label: "Sub Category",
      value: 2,
    },
    {
      label: "Sub Category Lv2",
      value: 3,
    },
  ];
}
