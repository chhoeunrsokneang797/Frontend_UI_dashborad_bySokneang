import { getAllBrand } from "../../requests/brand";
import { getAllProduct } from "../../requests/product";
import { useQueries } from "@tanstack/react-query";
import { getAllUser } from "../../requests/user";
import { getAllPurchase } from "../../requests/purchase";
import DashboardCard from "../../components/DashboardCard";
import {
  AppleFilled,
  CodeSandboxSquareFilled,
  IdcardFilled,
  ProductFilled,
} from "@ant-design/icons";
import { getAllCustomer } from "../../requests/customer";
import { getAllOrder } from "../../requests/order";

export default function Dashboard() {
  const [
    productQuery,
    userQuery,
    customerQuery,
    brandQuery,
    purchaseQuery,
    orderQuery,
  ] = useQueries({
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
        queryKey: ["customer"],
        queryFn: () => getAllCustomer(),
      },
      {
        queryKey: ["brand"],
        queryFn: () => getAllBrand(),
      },
      {
        queryKey: ["purchase"],
        queryFn: () => getAllPurchase(),
      },
      {
        queryKey: ["orders"],
        queryFn: () => getAllOrder(),
      },
    ],
  });
  const totalProducts = productQuery.data?.meta?.total ?? 0;
  const totalCustomers = customerQuery.data?.meta?.total ?? 0;
  const user = userQuery.data?.data || [];
  const brands = brandQuery.data?.data || [];
  const purchase = purchaseQuery.data?.data || [];
  const totalOrder = orderQuery.data?.meta?.total ?? 0;
  return (  
    <>
      <h1 className="text-3xl font-bold mb-4 ">WELCOME!</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DashboardCard
          title="Orders"
          count={totalOrder}
          icon={CodeSandboxSquareFilled}
        />
        <DashboardCard
          title="Products"
          count={totalProducts}
          icon={ProductFilled}
        />
        <DashboardCard title="Users" count={user.length} icon={IdcardFilled} />
        <DashboardCard
          title="Customers"
          count={totalCustomers}
          icon={IdcardFilled}
        />
        <DashboardCard
          title="Brands"
          count={brands.length}
          icon={AppleFilled}
        />
        <DashboardCard
          title="Purchases"
          count={purchase.length}
          icon={CodeSandboxSquareFilled}
        />
      </div>
    </>
  );
}
