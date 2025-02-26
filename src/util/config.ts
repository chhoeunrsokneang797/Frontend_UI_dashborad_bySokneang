const domain = import.meta.env.VITE_API_DOMIAN as string;
export const config = {
  imagePath: domain + "/storage/",
  baseUrl: domain + "/api",
};
