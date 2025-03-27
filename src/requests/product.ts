import type { Product } from "../types";
import { request } from "../util/request";

export async function getAllProduct(params: Record<string, unknown> = {}) {
  params = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== false && v !== null && v !== "" && v !== undefined && !(Array.isArray(v) && v.length === 0),
    ),
  );
  return await request<Product[]>({
    url: "/products",
    method: "GET",
    params,
  });
}

export async function getProductById(id: number) {
  return await request<Product>({
    url: `/products/${id}`,
    method: "GET",
  });
}
