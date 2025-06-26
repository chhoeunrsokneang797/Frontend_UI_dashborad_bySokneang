import type { Product } from "./product";
import { ProductVariant as ProductVariantEnum } from "../../enums/productVariant";

export type Attribute = {
  [K in ProductVariantEnum]: { [key in K]: string };
}[ProductVariantEnum];

export type ProductVariant = {
  id: number;
  code?: string;
  purchasePrice?: number;
  salePrice: number;
  quantity?: number;
  productId: number;
  product: Product;
  discount?: number;
  image?: string;
  attributes?: Attribute[];
};

type ProductVariantForm = Omit<ProductVariant, "image"> & {
  image?: UploadChangeParam<UploadFile>;
  key: string;
};
