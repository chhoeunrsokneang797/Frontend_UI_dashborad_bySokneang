import type { User } from "../types";
import { request } from "../util/request";

export async function getAllUser(params: Record<string, unknown> = {}) {
  return await request<User[]>({
    url: "/users",
    method: "GET",
    params,
  });
}

export async function getUserById(id: number) {
  return await request<User>({
    url: `/users/${id}`,
    method: "GET",
  });
}
