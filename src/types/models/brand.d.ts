import { ActiveStatus } from "../../enums/activeStatus";

export type Brand = {
  id: number;
  name: string;
  image?: string;
  description?: string;
  status: ActiveStatus;
};
