export type User = {
  id: number;
  name: string;
  phone: string | null;
  email: string;
  address: string | null;
  image: string | null;
  password: string;
  roleId: number;
  status: number;
};

export type Profile = User & {
  accessToken: string;
};

export type Product = {
  id: number;
  brandId: number;
  categoryId: number;
  description: string | null;
  image: string | null;
  productName: string;
  purchasePrice: number | null;
  quantity: number;
  salePrice: number;
  status: "Active" | "Inactive";
  type: number;
};

export type Brand = {
  id: number;
  name: string;
  code: string;
  fromCountry: string;
  image: string | null;
  description: string | null;
  status: "Active" | "Inactive";
};
export type Category = {
  id: number;
  name: string;
  image: string | null;
  description: string | null;
  parentId: number | null;
  status: "Active" | "Inactive";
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
  status: number;
};

export type Pagination<T> = {
  data: T;
  total: number;
};
