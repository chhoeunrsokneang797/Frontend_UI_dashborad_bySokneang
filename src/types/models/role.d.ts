import { ActiveStatus } from "../../enums/activeStatus";

export type Role = {
  id: number;
  name: string;
  description?: string;
  status: ActiveStatus;
};
