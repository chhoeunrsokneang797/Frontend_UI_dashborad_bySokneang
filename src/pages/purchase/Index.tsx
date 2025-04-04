import { Space, Table, TablePaginationConfig, TableProps } from "antd";
import { useQuery } from "@tanstack/react-query";
import type { Product, Purchase, User } from "../../types";
import { useNavigate } from "react-router";
import { getAllPurchase } from "../../requests/purchase";
import { profileStore } from "../../stores/profileStore";
import dayjs from "dayjs";
import DeleteButton from "../../components/DeleteButton";
import EditButton from "../../components/EditButton";
import Loading from "../../components/Loading";
import { getEnumLabel } from "../../util";
import { PaymentType } from "../../enums/paymentType";
import { defaultPageSize } from "../../constants";
import { useState } from "react";
type Params = {
  page: number;
  withProduct?: boolean;
  withUser?: boolean;
};
export default function PurchasePage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const [params, setParams] = useState<Params>({
    page: 1,
    withProduct: true,
    withUser: true,
  });
  const { data, isPending, refetch } = useQuery({
    queryKey: ["purchases", params],
    queryFn: () => getAllPurchase(params),
  });
  const abilities = profile?.abilities || [];
  if (isPending) {
    return <Loading />;
  }
  function handleTableChange(pagination: TablePaginationConfig) {
    const { current } = pagination;
    if (current !== undefined && current !== params.page) {
      setParams((prev) => ({
        ...prev,
        page: current,
      }));
      refetch();
    }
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
      key: "paymentType",
      title: "Payment Type",
      dataIndex: "paymentType",
      align: "center",
      render: (type: number) => getEnumLabel(PaymentType, type),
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
          { abilities.includes("purchase:update") && (
            <EditButton onClick={ () => navigate(`/purchases/${id}/edit`) } />
          ) }
          { abilities.includes("purchase:delete") && (
            <DeleteButton url={ `/purchases/${id}` } onDelete={ () => refetch() } />
          ) }
        </Space>
      ),
    },
  ];
  return (
    <Table
      columns={ columns }
      rowKey="id"
      dataSource={ data?.data }
      pagination={ {
        current: params.page,
        pageSize: defaultPageSize,
        total: data?.meta?.total,
      } }
      onChange={ handleTableChange }
    />
  );
}
