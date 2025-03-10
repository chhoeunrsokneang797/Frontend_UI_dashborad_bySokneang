import { format } from "date-fns";

export function getOptionFromEnum<T extends Record<string, string | number>>(enumType: T) {
  return Object.entries(enumType)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}

export function formatDate(date: string, dateFormat: string = "dd-MM-yyyy") {
  if (new Date(date).toString() !== "Invalid Date") {
    return format(new Date(date), dateFormat);
  }
  return date;
}

export function createDate(date: Date | string | undefined) {
  if (date == undefined || new Date(date).toString() == "Invalid Date") {
    return "";
  }
  if (typeof date === "string") {
    return formatDate(date, "yyyy-MM-dd");
  }
  return formatDate(date.toISOString(), "yyyy-MM-dd");
}

export function urlToAbility(url: string) {
  switch (true) {
    case url === "/dashboard":
      return "dashboard:view";

    case url === "/products":
      return "product:view";
    case url === "/products/create":
      return "product:create";
    case /^\/products\/edit\/[^/]+$/.test(url):
      return "product:update";

    case url === "/brands":
      return "brand:view";
    case url === "/brands/create":
      return "brand:create";
    case /^\/brands\/edit\/[^/]+$/.test(url):
      return "brand:update";

    case url === "categories":
      return "category:view";
    case url === "/categories/create":
      return "category:create";
    case /^\/categories\/edit\/[^/]+$/.test(url):
      return "category:update";

    case url === "/users":
      return "user:view";
    case url === "/users/create":
      return "user:create";
    case /^\/users\/edit\/[^/]+$/.test(url):
      return "user:update";

    case url === "/roles":
      return "role:view";
    case url === "/roles/create":
      return "role:create";
    case /^\/roles\/edit\/[^/]+$/.test(url):
      return "role:update";

    case url === "/abilities":
      return "ability:view";
    case url === "/abilities/create":
      return "ability:create";
    case /^\/abilities\/edit\/[^/]+$/.test(url):
      return "ability:update";

    case url === "/purchases":
      return "purchase:view";
    case url === "/purchases/create":
      return "purchase:create";
    case /^\/purchases\/edit\/[^/]+$/.test(url):
      return "purchase:update";

    case url === "/order":
      return "order:view";
    case url === "/order/create":
      return "order:create";
    case /^\/order\/edit\/[^/]+$/.test(url):
      return "order:update";

    default:
      return "";
  }
}
export function abilityToUrl(ability: string) {
  switch (true) {
    case ability === "dashboard:view":
      return "/dashboard";
    case ability === "product:view":
      return "/products";
    case ability === "product:create":
      return "/products/create";

    case ability === "brand:view":
      return "/brands";
    case ability === "brand:create":
      return "/brands/create";

    case ability === "category:view":
      return "/categories";
    case ability === "category:create":
      return "/categories/create";

    case ability === "user:view":
      return "/users";

    case ability === "role:view":
      return "/roles";
  }
}
