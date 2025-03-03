import { Ability } from "../types";
import { request } from "../util/request";

export async function getAllAbilities(params: Record<string, unknown> = {}) {
  return await request<Ability[]>({ url: "/abilities", params });
}

export async function getAbilityById(id: number) {
  return await request<Ability>({ url: "/abilities/" + id });
}

export async function getAbilityByRoleId(id: number) {
  return await request<Ability[]>({ url: "/abilities/role/" + id });
}
