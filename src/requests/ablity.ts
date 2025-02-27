import { Ability } from "../types";
import { request } from "../util/request";

export async function getAllAbilities(params: Record<string, unknown> = {}) {
  const res = await request<Ability[]>({ url: "/abilities", params });
  if (res instanceof Error) {
    console.log(res);
    return [];
  }
  return res;
}

export async function getAbilityById(id: number) {
  const res = await request<Ability>({ url: "/abilities/" + id });
  if (res instanceof Error) {
    console.log(res);
    return null;
  }
  return res;
}
