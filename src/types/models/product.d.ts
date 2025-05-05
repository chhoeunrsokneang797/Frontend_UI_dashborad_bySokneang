import { ActiveStatus } from "../../enums/activeStatus";
import { ProductType } from "../../enums/productType";
import type { Category } from "./category";
import type { Brand } from "./brand";
import type { Specification } from "./specification";
import { Promotion } from "./promotion";

export type Product = {
  id: number;
  brandId: number;
  categoryId: number;
  mainCategoryId: number;
  subCategoryId: number;
  description?: string;
  images: string[];
  name: string;
  code?: string;
  purchasePrice?: number;
  quantity: number;
  salePrice: number;
  status: ActiveStatus;
  type: ProductType;
  brand?: Brand;
  category?: Category;
  mainCategory?: Category;
  subCategory?: Category;
  specifications?: Specification[];
  promotion?: Promotion;
};
