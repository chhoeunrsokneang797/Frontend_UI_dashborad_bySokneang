import axios, { AxiosError } from "axios";
import { profileStore } from "../stores/profileStore";
import { config } from "./config";
import type { Link, Meta } from "../types";
type Response<T> = {
  data?: T;
  error?: AxiosError;
  links?: Link;
  meta?: Meta;
};
type RequestConfig = {
  url: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  data?: Record<string, unknown> | FormData | unknown[];
  params?: Record<string, unknown>;
};
export const request = async <T>(requestConfig: RequestConfig): Promise<Response<T>> => {
  const { url, method = "GET", data, params } = requestConfig;
  const accessToken = profileStore.getState().profile?.accessToken;

  let headers = {
    Authorization: "",
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (accessToken) {
    headers = {
      ...headers,
      Authorization: `Bearer ${accessToken}`,
    };
  }
  if (data instanceof FormData) {
    headers = {
      ...headers,
      "Content-Type": "multipart/form-data",
    };
  }

  try {
    const res = await axios({
      url: `${config.baseUrl}${url}`,
      method,
      data,
      headers,
      params,
    });
    return {
      data: res.data.data,
      links: res.data.links,
      meta: res.data.meta,
    };
  } catch (err) {
    const error = err as AxiosError;
    if (error.status === 401) {
      //invalid token or expired token
      profileStore.getState().logout();
    }
    return {
      error,
    };
  }
};
