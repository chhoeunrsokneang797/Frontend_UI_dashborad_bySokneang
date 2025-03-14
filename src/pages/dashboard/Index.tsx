import { getAllBrand } from "../../requests/brand";
import { getAllProduct } from "../../requests/product";
import { useQueries } from "@tanstack/react-query";
import { getAllUser } from "../../requests/user";
import { getAllPurchase } from "../../requests/purchase";
import DashboardCard from "../../components/DashboardCard";
import { ShoppingCartOutlined } from "@ant-design/icons";

export default function Dashboard() {
  const [productQuery, userQuery, brandQuery, purchaseQuery] = useQueries({
    queries: [
      {
        queryKey: ["product"],
        queryFn: () => getAllProduct(),
      },
      {
        queryKey: ["user"],
        queryFn: () => getAllUser(),
      },
      {
        queryKey: ["brand"],
        queryFn: () => getAllBrand(),
      },
      {
        queryKey: ["purchase"],
        queryFn: () => getAllPurchase(),
      },
    ],
  });
  const products = productQuery.data?.data || [];
  const user = userQuery.data?.data || [];
  const brands = brandQuery.data?.data || [];
  const purchase = purchaseQuery.data?.data || [];

  return (
    <div className="p-4 bg-slate-100 ">
      <h1 className="text-3xl font-bold mb-4 ">WELCOME!</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DashboardCard
          title="Purchases"
          count={purchase.length}
          icon={ShoppingCartOutlined}
        />
        <DashboardCard
          title="Products"
          count={products.length}
          icon={ShoppingCartOutlined}
        />
        <DashboardCard
          title="Users"
          count={user.length}
          icon={ShoppingCartOutlined}
        />
        <DashboardCard
          title="Brands"
          count={brands.length}
          icon={ShoppingCartOutlined}
        />
      </div>
    </div>
  );
}
