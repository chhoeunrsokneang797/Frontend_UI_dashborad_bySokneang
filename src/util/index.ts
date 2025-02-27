import { ActiveStatus } from "../enums/activeStatus";

export function getStatusOptions() {
  return Object.entries(ActiveStatus)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}
