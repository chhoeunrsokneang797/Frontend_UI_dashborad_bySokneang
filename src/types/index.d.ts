export type User = {
  id: number;
  name: string;
  email: string;
};

export type Profile = User & {
  accessToken: string;
};

export type Product = {
  id: number;
};

export type Brand = {
  id: number;
};
export type Category = {
  id: number;
};
