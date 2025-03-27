import type { Category } from "../types";
import { request } from "../util/request";

export async function getAllCategory(params: Record<string, unknown> = {}) {
  return await request<Category[]>({
    url: "/categories",
    params,
  });
}
export async function getCategoryById(id: number) {
  return await request<Category>({
    url: "/categories/" + id,
  });
}
