import { Promotion } from "../types";
import { request } from "../util/request";

export async function getAllPromotion(params: Record<string, unknown> = {}) {
  return await request<Promotion[]>({
    url: "/promotions",
    method: "GET",
    params,
  });
}

export async function getPromotionById(
  id: number,
  params: Record<string, unknown> = {}
) {
  return await request<Promotion>({
    url: `/promotions/${id}`,
    method: "GET",
    params,
  });
}
