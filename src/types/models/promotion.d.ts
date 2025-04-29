import { Product } from "./product";

export type Promotion = {
  name: string;
  startDate: string;
  endDate: string;
  description?: string;
  discount: number;
  products?: Product[];
};
