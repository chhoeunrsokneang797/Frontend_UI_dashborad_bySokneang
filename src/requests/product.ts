import { Product } from "../types";
import { request } from "../util/request";

export async function getAllProduct(params: Record<string, unknown> = {}) {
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
