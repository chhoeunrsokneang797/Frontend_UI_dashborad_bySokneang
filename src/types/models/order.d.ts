import { PaymentType } from "../../enums/paymentType";
import type { Product } from "./product";
import type { User } from "./user";
export type Order = {
  id: number;
  userId: number;
  productId: number;
  orderDate: string;
  quantity: number;
  discount?: number;
  paymentType: PaymentType;
  paymentDate?: string;
  deliveryStatus: number;
  deliveryDate?: string;
  product?: Product;
  user?: User;
};
