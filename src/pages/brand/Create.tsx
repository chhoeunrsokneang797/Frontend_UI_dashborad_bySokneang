import { useQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Brand } from "../../types";
export default function CreateBrandPage() {
  const { data, isPending } = useQuery({
    queryKey: ["brand"],
    queryFn: async () => {
      const res = await request<Brand[]>({
        url: "/brands",
      });
      if (res instanceof Error) {
        throw new Error("Failed to fetch brands");
      }
      return res;
    },
  });

  if (isPending) {
    return <div>Loading...</div>;
  }

  return <div>{}</div>;
}
