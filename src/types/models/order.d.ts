import { PaymentType } from "../../enums/paymentType";
import type { Product } from "./product";
import type { User } from "./user";
import type { Attribute } from "./productVariant";

export type Order = {
  id: number;
  userId: number;
  productId: number;
  orderDate: string;
  quantity: number;
  discount?: number;
  price: number;
  deliveryFee: number;
  paymentType: PaymentType;
  paymentDate?: string;
  deliveryStatus: number;
  deliveryDate?: string;
  product?: Product;
  user?: User;
  deliveryStatusHistories?: DeliverStatusHistory[];
  image?: string;
  address?: Address;
  attributes?: Attribute[];
};

export type Address = {
  name: string;
  phone: string;
  email?: string;
  province: string;
  district: string;
  commune?: string;
  village?: string;
  street?: string;
  home?: string;
  postCode?: string;
  building?: string;
};

export type DeliverStatusHistory = {
  id: number;
  orderId: number;
  beforeStatus: number;
  afterStatus: number;
  createdAt: string;
  order?: Order;
  user?: User;
};
