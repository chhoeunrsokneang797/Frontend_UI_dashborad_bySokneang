import { Brand } from "../types";
import { request } from "../util/request";

export async function getAllBrand(params: Record<string, unknown> = {}) {
  const res = await request<Brand[]>({
    url: "/brands",
    params,
  });
  if (res instanceof Error) {
    console.log(res);
    return [];
  }
  return res;
}
export async function getCategoryById(id: number) {
  const res = await request<Brand>({
    url: "/brands/" + id,
  });
  if (res instanceof Error) {
    console.log(res);
    return null;
  }
  return res;
}
