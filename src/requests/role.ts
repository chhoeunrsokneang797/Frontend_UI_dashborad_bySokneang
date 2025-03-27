import type { Role } from "../types";
import { request } from "../util/request";

export async function getAllRole() {
  return await request<Role[]>({
    url: "/roles",
  });
}
export async function getRoleById(id: number) {
  return await request<Role>({
    url: `/roles/${id}`,
  });
}
