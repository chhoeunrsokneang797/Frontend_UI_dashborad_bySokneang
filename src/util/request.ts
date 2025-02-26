import axios, { AxiosError } from "axios";
import { profileStore } from "../stores/profileStore";
type RequestConfig = {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: Record<string, unknown> | FormData;
};
export const request = async <T>(config: RequestConfig): Promise<T | AxiosError> => {
  const { url, method = "GET", data } = config;
  const baseUrl = import.meta.env.VITE_BASE_API;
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
      url: `${baseUrl}${url}`,
      method,
      data,
      headers,
    });
    return res.data as T;
  } catch (err) {
    return err as AxiosError;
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
