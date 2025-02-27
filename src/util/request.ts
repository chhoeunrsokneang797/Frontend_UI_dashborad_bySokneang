import axios, { AxiosError } from "axios";
import { profileStore } from "../stores/profileStore";
import { config } from "./config";
type RequestConfig = {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: Record<string, unknown> | FormData;
  params?: Record<string, unknown>;
};
export const request = async <T>(requestConfig: RequestConfig): Promise<T | AxiosError> => {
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
    return res.data as T;
  } catch (err) {
    const error = err as AxiosError;
    if (error.status === 401) {
      //invalid token or expired token
      profileStore.getState().logout();
    }
    return error;
  }
  // return axios({
  //   url: `${baseUrl}${url}`,
  //   method,
  //   data,
  //   headers,
  // })
  //   .then((res) => res.data as T)
  //   .catch((err) => {
  //     return err as AxiosError;
  //   });
};
