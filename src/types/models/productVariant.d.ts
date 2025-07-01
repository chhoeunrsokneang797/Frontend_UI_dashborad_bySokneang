import type { Product } from "./product";
import { ProductVariant as ProductVariantEnum } from "../../enums/productVariant";

export type Attribute = Partial<Record<ProductVariantEnum, string>>;

export type ProductVariant = {
  id: number;
  code?: string;
  purchasePrice?: number;
  salePrice: number;
  quantity?: number;
  productId: number;
  product: Product;
  discount?: number;
  attributes?: Attribute;
};

type ProductVariantForm = {
  enabled?: boolean;
  code?: string;
  purchasePrice?: number;
  salePrice?: number;
  quantity?: number;
  discount?: number;
  attributes?: Attribute;
};

export type VariantOption = Partial<Record<ProductVariantEnum, string[]>>;
