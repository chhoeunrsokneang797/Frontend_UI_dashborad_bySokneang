import type { Feedback } from "../types";
import { request } from "../util/request";

export async function getAllFeedback(params: Record<string, unknown> = {}) {
  return await request<Feedback[]>({
    url: "/feedback",
    method: "GET",
    params,
  });
}

export async function getFeedbackById(id: number) {
  return await request<Feedback>({
    url: `/feedback/${id}`,
    method: "GET",
  });
}
