import type { Order } from "../types";
import { request } from "../util/request";

export async function getAllOrder(params: Record<string, unknown> = {}) {
  return await request<Order[]>({
    url: "/orders",
    method: "GET",
    params,
  });
}

export async function getOrderById(id: number) {
  return await request<Order>({
    url: `/orders/${id}`,
    method: "GET",
  });
}
