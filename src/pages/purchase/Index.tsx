import { Space, Table, TableProps } from "antd";
import { useQuery } from "@tanstack/react-query";
import type { Product, Purchase, User } from "../../types";
import { useNavigate } from "react-router";
import { getAllPurchase } from "../../requests/purchase";
import { profileStore } from "../../stores/profileStore";
import dayjs from "dayjs";
import DeleteButton from "../../components/DeleteButton";
import EditButton from "../../components/EditButton";
import Loading from "../../components/Loading";

export default function PurchasePage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["purchases"],
    queryFn: () => getAllPurchase({ withUser: true, withProduct: true }),
  });
  const abilities = profile?.abilities || [];
  if (isPending) {
    return <Loading />;
  }

  const columns: TableProps<Purchase>["columns"] = [
    {
      key: "userId",
      title: "User",
      dataIndex: "user",
      render: (user: User) => user.name,
    },
    {
      key: "productId",
      title: "Product",
      dataIndex: "product",
      render: (product: Product) => product.name,
    },
    {
      key: "purchaseDate",
      title: "Purchase Date",
      dataIndex: "purchaseDate",
      render: (date) => dayjs(date).format("DD-MM-YYYY"),
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
    },
    {
      key: "discount",
      title: "Discount",
      dataIndex: "discount",
    },
    {
      key: "paymentTypeText",
      title: "Payment Type",
      dataIndex: "paymentTypeText",
    },
    {
      key: "paymentDate",
      title: "Payment Date",
      dataIndex: "paymentDate",
      render: (date) => (date ? dayjs(date).format("DD-MM-YYYY") : ""),
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          { abilities.includes("purchase:update") && <EditButton onClick={ () => navigate(`/purchases/${id}/edit`) } /> }
          { abilities.includes("purchase:delete") && <DeleteButton url={ `/purchases/${id}` } onDelete={ () => refetch() } /> }
        </Space>
      ),
    },
  ];
  return <Table columns={ columns } rowKey="id" dataSource={ data?.data } />;
}
