import { ActiveStatus } from "../enums/activeStatus";
import { CategoryType } from "../enums/categoryType";
import { ProductType } from "../enums/productType";

export type User = {
  id: number;
  name: string;
  phone: string | null;
  email: string;
  address: string | null;
  image: string | null;
  password: string;
  roleId: number;
  status: ActiveStatus;
  statusText: keyof typeof ActiveStatus;
  role?: Role;
};

export type Profile = User & {
  accessToken: string;
  abilities: string[];
};

export type Product = {
  id: number;
  brandId: number;
  categoryId: number;
  mainCategoryId: number;
  subCategoryId: number;
  description: string | null;
  image: string | null;
  name: string;
  code: string;
  purchasePrice: number | null;
  quantity: number;
  salePrice: number;
  status: ActiveStatus;
  statusText: keyof typeof ActiveStatus;
  type: number;
  typeText: keyof typeof ProductType;
  brand?: Brand;
  category?: Category;
  mainCategory?: Category;
  subCategory?: Category;
};

export type Brand = {
  id: number;
  name: string;
  image: string | null;
  description: string | null;
  status: ActiveStatus;
  statusText: keyof typeof ActiveStatus;
};
export type Category = {
  id: number;
  name: string;
  image: string | null;
  description: string | null;
  parentId: number | null;
  status: ActiveStatus;
  statusText: keyof typeof ActiveStatus;
  subCategories: Category[];
  type: CategoryType;
  typeText: keyof typeof CategoryType;
  parentCategory?: Category;
  brands?: Brand[];
};
export type Order = {
  id: number;
  userId: number;
  productId: number;
  orderDate: string;
  quantity: number;
  discount: number | null;
  paymentType: number;
  paymentTypeText: string;
  paymentDate: string;
  deliveryStatus: number;
  deliveryStatusText: string;
  deliveryDate: string | null;
  product?: Product;
  user?: User;
};
export type Purchase = {
  id: number;
  productId: number;
  purchaseDate?: string;
  quantity: number;
  discount: number | null;
  paymentType: number;
  paymentTypeText: keyof typeof PaymentType;
  paymentDate?: string;
  user?: User;
  product?: Product;
};
export type Ability = {
  id: number;
  action: string;
};

export type Customers = {
  id: number;
  address: string;
  customerId: number;
  email: string;
  name: string;
  password: string;
  phoneNumber: string;
  roleId: number;
};

export type Role = {
  id: number;
  name: string;
  description: string;
  status: ActiveStatus;
  statusText: keyof typeof ActiveStatus;
};
export type Feature = {
  id: number;
  name: string;
  categories: Category[];
  description?: string;
};

export type Pagination<T> = {
  data: T;
  total: number;
};

export type Link = {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
};

export type Meta = {
  current_page: number;
  from: number;
  last_page: number;
  links: {
    url: string | null;
    label: string;
    active: boolean;
  }[];
  path: string;
  per_page: number;
  to: number;
  total: number;
};

export type Option = {
  label: string;
  value: number | string;
};

export type FormError = {
  error: string;
  errors: {
    [key: string]: string[];
  };
};
