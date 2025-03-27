import { ActiveStatus } from "../../enums/activeStatus";
import { CategoryType } from "../../enums/categoryType";
import type { Brand } from "./brand";
export type Category = {
  id: number;
  name: string;
  image?: string;
  description?: string;
  parentId?: number;
  status: ActiveStatus;
  subCategories?: Category[];
  type: CategoryType;
  parentCategory?: Category;
  brands?: Brand[];
};
