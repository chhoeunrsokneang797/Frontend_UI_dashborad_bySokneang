export * from "./models/ability";
export * from "./models/brand";
export * from "./models/user";
export * from "./models/category";
export * from "./models/feature";
export * from "./models/order";
export * from "./models/pagination";
export * from "./models/product";
export * from "./models/profile";
export * from "./models/purchase";
export * from "./models/role";
export * from "./models/promotion";
export * from "./models/specification";
export * from "./models/feedback";
export * from "./models/applyshop";
export * from "./models/deliveryCondition";
export * from "./models/productVariant";

export type Option = {
  label: string;
  value: number | string;
};

export type FormError = {
  error:
    | string
    | {
        message: string;
      };
  message: string;
  errors: {
    [key: string]: string[];
  };
};
