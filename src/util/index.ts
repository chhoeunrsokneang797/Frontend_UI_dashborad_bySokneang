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

export function isAllowedUrl(currentPath: string, abilities: string[]) {
  const parts = currentPath.split("/");
  console.log(parts.length);
  const resource = parts[1] ?? "";
  if (parts.length <= 2) {
    return abilities.includes(toSingular(resource) + ":view");
  }
  if (parts.length > 2 && currentPath.includes("create")) {
    return abilities.includes(toSingular(resource) + ":create");
  }
  if (parts.length > 2 && currentPath.includes("edit")) {
    return abilities.includes(toSingular(resource) + ":update");
  }
  //specail role for set ability
  if (parts.length == 4 && currentPath.includes("/roles/abilities/")) {
    return abilities.includes("role:setAbilities");
  }
  return false;
}

export function getFirstMenu(abilities: string[]) {
  const firstMenu = abilities.find((ability) => ability.endsWith(":view") || ability.endsWith(":create"));
  if (firstMenu) {
    const [resource, action] = firstMenu.split(":");
    if (action === "view") return "/" + toPlural(resource);
    if (action === "create") return "/" + toPlural(resource) + "/create";
  }
  return "/login";
}
function toPlural(str: string) {
  if (str == "product") {
    return "products";
  }
  if (str == "brand") {
    return "brands";
  }
  if (str == "category") {
    return "categories";
  }
  if (str == "user") {
    return "users";
  }
  if (str == "role") {
    return "roles";
  }
  if (str == "ability") {
    return "abilities";
  }
  return str;
}

function toSingular(str: string) {
  if (str == "products") {
    return "product";
  }
  if (str == "brands") {
    return "brand";
  }
  if (str == "categories") {
    return "category";
  }
  if (str == "users") {
    return "user";
  }
  if (str == "roles") {
    return "role";
  }
  if (str == "abilities") {
    return "ability";
  }
  return str;
}
