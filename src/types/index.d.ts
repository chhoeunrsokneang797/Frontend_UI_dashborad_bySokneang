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
  status: number;
  type: number;
};

export type Brand = {
  id: number;
  name: string;
  code: string;
  from_country: string;
  image: string | null;
  description: string | null;
  status: number;
};
export type Category = {
  id: number;
  name: string;
  image: string | null;
  description: string | null;
  parent_id: number | null;
  status: number;
};

export type Abilities = {
  id: number;
  action: string;
};

export type Customers = {
  id: number;
  address: string;
  customer_id: number;
  email: string;
  name: string;
  password: string;
  phone_number: string;
  role_id: number;
};

export type Roles = {
  id: number;
  name: string;
  description: string;
  status: number;
};
