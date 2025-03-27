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
