import { PaymentType } from "../../enums/paymentType";
import type { User } from "./user";
import type { Product } from "./product";
export type Purchase = {
  id: number;
  productId: number;
  purchaseDate: string;
  quantity: number;
  discount?: number;
  paymentType: PaymentType;
  paymentDate?: string;
  user?: User;
  product?: Product;
};
