import { Customers } from "../types";
import { request } from "../util/request";

export async function getAllCustomer(params: Record<string, unknown> = {}) {
  return await request<Customers[]>({
    url: "/customers",
    method: "GET",
    params,
  });
}

export async function getCustomerById(id: number) {
  return await request<Customers>({
    url: `/customers/${id}`,
    method: "GET",
  });
}
