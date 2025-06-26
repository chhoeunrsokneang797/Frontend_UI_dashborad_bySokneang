import { pluralToSingularMap, singularToPluralMap } from "../constants";

export function getOptionFromEnum<T extends Record<string, string | number>>(enumType: T) {
  return Object.entries(enumType)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({
      label: key,
      value,
    }));
}

export function isAllowedUrl(currentPath: string, abilities: string[]) {
  const parts = currentPath.split("/");
  if (parts.length < 2) return false;
  const resource = parts[1];
  if (parts.length == 2) {
    return abilities.includes(toSingular(resource) + ":view");
  }
  const action = parts.slice(-1)[0];
  let ability = action;
  if (action === "edit") {
    ability = "update";
  }
  return abilities.includes(toSingular(resource) + ":" + ability);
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

export function toPlural(str: string): string {
  return singularToPluralMap[str] || str;
}

export function toSingular(str: string): string {
  return pluralToSingularMap[str] || str;
}

export function getDefaultQueryParams<T>(url: string) {
  const newUrl = new URL(url);
  const queryParams = new URLSearchParams(newUrl.search);
  const queryParamsObject: Record<string, unknown> = {};
  queryParams.forEach((value, key) => {
    const arrayKeyMatch = key.match(/^(.+)\[(\d+)\]$/);
    if (arrayKeyMatch) {
      const [, baseKey] = arrayKeyMatch;
      if (!queryParamsObject[baseKey]) {
        queryParamsObject[baseKey] = [];
      }
      (queryParamsObject[baseKey] as unknown[]).push(value);
    } else {
      // Check if the value is in the format [val1,val2]
      const arrayValueMatch = value.match(/^\[(.*)\]$/);
      if (arrayValueMatch) {
        queryParamsObject[key] = arrayValueMatch[1].split(",");
      } else if (value.includes(",")) {
        // Split values separated by commas into an array
        queryParamsObject[key] = value.split(",");
      } else {
        queryParamsObject[key] = value;
      }
    }
  });

  // Remove empty or null values and specific keys
  Object.entries(queryParamsObject).forEach(([key, value]) => {
    if (value === "" || value === null) {
      delete queryParamsObject[key];
    }
  });

  return queryParamsObject as T;
}

export function getEnumLabel<T extends Record<string, string | number>>(enumObject: T, enumValue: string | number): string {
  const keys = Object.keys(enumObject).filter((key) => enumObject[key] === enumValue);
  return keys.length > 0 ? keys[0] : "";
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + "...";
}

const getProxiedImageUrl = (url: string): string => {
  const API_DOMAIN = import.meta.env.VITE_API_DOMIAN;
  const storagePrefix = `${API_DOMAIN}/storage/`;
  const proxyPrefix = `${API_DOMAIN}/proxy-image/`;
  if (url.startsWith(storagePrefix)) {
    return url.replace(storagePrefix, proxyPrefix);
  }
  return url;
};

export async function urlToFile(url: string, name: string): Promise<File | null> {
  try {
    const imageUrl = getProxiedImageUrl(url);
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const fileType = blob.type || "image/jpeg";
    return new File([blob], name, { type: fileType });
  } catch {
    return null;
  }
}
