import type { Feature } from "../types";
import { request } from "../util/request";

export async function getAllFeature(params: Record<string, unknown> = {}) {
  return await request<Feature[]>({
    url: "/features",
    method: "GET",
    params,
  });
}

export async function getFeatureById(id: number) {
  return await request<Feature>({
    url: `/features/${id}`,
    method: "GET",
  });
}

export async function createFeature(data: FormData) {
  return await request<Feature>({
    url: "/features",
    method: "POST",
    data,
  });
}
