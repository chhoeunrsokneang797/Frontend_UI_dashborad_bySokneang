import { ActiveStatus } from "../../enums/activeStatus";
import type { Role } from "./role";

export type User = {
  id: number;
  name: string;
  phone?: string;
  email: string;
  address?: string;
  image?: string;
  password: string;
  roleId: number;
  status: ActiveStatus;
  role?: Role;
};
