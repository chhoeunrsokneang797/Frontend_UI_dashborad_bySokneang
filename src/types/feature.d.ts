import type { Category } from "./category";
export type Feature = {
  id: number;
  name: string;
  categories?: Category[];
  description?: string;
};
