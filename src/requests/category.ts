import { Category } from "../types";
import { request } from "../util/request";

export async function getAllCategory(params: Record<string, unknown> = {}) {
  const res = await request<Category[]>({
    url: "/categories",
    params,
  });
  if (res instanceof Error) {
    console.log(res);
    return [];
  }
  return res;
}
export async function getCategoryById(id: number) {
  const res = await request<Category>({
    url: "/categories/" + id,
  });
  if (res instanceof Error) {
    console.log(res);
    return null;
  }
  return res;
}
