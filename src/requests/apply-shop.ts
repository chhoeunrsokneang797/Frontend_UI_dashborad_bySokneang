import type { ApplyShop } from "../types";
import { request } from "../util/request";

export async function getAllApplyShop() {
  return await request<ApplyShop[]>({
    url: "/apply-shops",
  });
}

export async function getApplyShopById(id: number) {
  return await request<ApplyShop>({
    url: "/apply-shops/" + id,
  });
}
