import { request } from "../util/request";
import { User } from "../types";
export async function checkLoginUser() {
  try {
    const user = await request<User>({
      url: "/user",
      method: "GET",
    });
    return user;
  } catch (err) {
    console.log(err);
    return null;
  }
}
