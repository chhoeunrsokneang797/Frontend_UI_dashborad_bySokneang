import { Role } from "../types";
import { request } from "../util/request";

export async function getAllRole() {
  const res = await request<Role[]>({
    url: "/roles",
  });
  if (res instanceof Error) {
    console.log(res);
    return [];
  }
  return res;
}
export async function getRoleById(id: number) {
  const res = await request<Role>({
    url: `/roles/${id}`,
  });
  if (res instanceof Error) {
    console.log(res);
    return null;
  }
  return res;
}
