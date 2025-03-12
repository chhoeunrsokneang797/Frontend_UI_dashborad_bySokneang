import { message, Modal } from "antd";
import { format } from "date-fns";
import { request } from "./request";

export function getOptionFromEnum<T extends Record<string, string | number>>(
  enumType: T
) {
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
  const firstMenu = abilities.find(
    (ability) => ability.endsWith(":view") || ability.endsWith(":create")
  );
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
  Object.entries(singularToPluralMap).map(([singular, plural]) => [
    plural,
    singular,
  ])
);

function toPlural(str: string): string {
  return singularToPluralMap[str] || str;
}

function toSingular(str: string): string {
  return pluralToSingularMap[str] || str;
}

export function confirmDelete({
  url,
  onClose,
}: {
  url: string;
  onClose: () => void;
}) {
  Modal.confirm({
    title: "Delete",
    content: "Are you sure you want to delete this?",
    centered: true,
    okText: "Delete",
    okType: "danger",
    onOk: async () => {
      const res = await request({
        url,
        method: "DELETE",
      });
      if (res.error) {
        message.error({
          content: "Failed to delete. Please try again later.",
        });
        return;
      }
      message.success({
        content: "Deleted successfully.",
      });
      onClose();
    },
  });
}
