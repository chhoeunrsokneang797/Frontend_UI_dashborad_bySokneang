import type { User } from "./user";
export type Profile = User & {
  accessToken: string;
  abilities: string[];
};
