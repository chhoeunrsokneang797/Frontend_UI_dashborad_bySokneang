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
  const rest = parts.slice(2).join("/");
  if (parts.length == 2) {
    return abilities.includes(toSingular(resource) + ":view");
  }
  if (rest.includes("create")) {
    return abilities.includes(toSingular(resource) + ":create");
  }
  if (rest.includes("edit")) {
    return abilities.includes(toSingular(resource) + ":update");
  }
  //specail role for set ability
  if (parts.length == 4 && rest.includes("/roles/abilities/")) {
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
const singularToPluralMap: Record<string, string> = {
  product: "products",
  brand: "brands",
  category: "categories",
  user: "users",
  role: "roles",
  ability: "abilities",
  purchase: "purchases",
};

const pluralToSingularMap: Record<string, string> = Object.fromEntries(
  Object.entries(singularToPluralMap).map(([singular, plural]) => [plural, singular]),
);

function toPlural(str: string): string {
  return singularToPluralMap[str] || str;
}

function toSingular(str: string): string {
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
