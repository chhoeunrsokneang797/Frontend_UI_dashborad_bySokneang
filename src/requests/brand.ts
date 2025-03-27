import type { Brand } from "../types";
import { request } from "../util/request";

export async function getAllBrand(params: Record<string, unknown> = {}) {
  return await request<Brand[]>({
    url: "/brands",
    params,
  });
}
export async function getBrandById(id: number) {
  return await request<Brand>({
    url: "/brands/" + id,
  });
}
