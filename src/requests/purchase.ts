import type { Purchase } from "../types";
import { request } from "../util/request";

export async function getAllPurchase(params: Record<string, unknown> = {}) {
  return await request<Purchase[]>({
    url: "/purchases",
    method: "GET",
    params,
  });
}

export async function getPurchaseById(id: number) {
  return await request<Purchase>({
    url: `/purchases/${id}`,
    method: "GET",
  });
}
