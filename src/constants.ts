export const defaultImage = "/assets/images/no-image.jpg" as const;
export const singularToPluralMap: Record<string, string> = {
  product: "products",
  brand: "brands",
  category: "categories",
  user: "users",
  role: "roles",
  ability: "abilities",
  purchase: "purchases",
  feature: "features",
  order: "orders",
  customer: "customers",
  promotion: "promotions",
  "apply-shop": "apply-shops",
  "order-payment": "order-payments",
} as const;

export const pluralToSingularMap: Record<string, string> = Object.fromEntries(
  Object.entries(singularToPluralMap).map(([singular, plural]) => [
    plural,
    singular,
  ])
);

export const defaultPageSize = 15 as const;

export const maxProductImages = 10 as const;
