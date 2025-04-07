import {
  Button,
  Modal,
  Space,
  Table,
  TablePaginationConfig,
  TableProps,
} from "antd";
import { useQuery } from "@tanstack/react-query";
import { getAllOrder } from "../../requests/order";
import type { Order, Product, User } from "../../types";
import dayjs from "dayjs";
import { useNavigate } from "react-router";
import { profileStore } from "../../stores/profileStore";
import { EditOutlined, HistoryOutlined } from "@ant-design/icons";
import Loading from "../../components/Loading";
import { useState } from "react";
import { getEnumLabel } from "../../util";
import { DeliveryStatus } from "../../enums/deliverystatus";
import { PaymentType } from "../../enums/paymentType";
import { defaultPageSize } from "../../constants";
type Params = {
  page: number;
  withProduct?: boolean;
  withUser?: boolean;
  withDeliveryStatusHistories: boolean;
};

export default function OrderPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const [selectedOrder, setSelectedOrder] = useState<Order>();
  const [params, setParams] = useState<Params>({
    page: 1,
    withProduct: true,
    withUser: true,
    withDeliveryStatusHistories: true,
  });
  const { data, isPending, refetch } = useQuery({
    queryKey: ["order", params],
    queryFn: () => getAllOrder(params),
  });
  if (isPending) {
    return <Loading />;
  }

  function showHistories(id: number) {
    setSelectedOrder(data?.data?.find((order) => order.id === id));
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
  const abilities = profile?.abilities || [];
  const columns: TableProps<Order>["columns"] = [
    {
      key: "userId",
      title: "User",
      dataIndex: "user",
      render: (user: User) => user?.name ?? "",
    },
    {
      key: "productId",
      title: "Product",
      dataIndex: "product",
      render: (product: Product) => product?.name,
    },
    {
      key: "orderDate",
      title: "Order Date",
      dataIndex: "orderDate",
      render: (date) => dayjs(date).format("DD-MM-YYYY"),
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
      align: "center",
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
      key: "deliveryStatus",
      title: "Delivery Status",
      dataIndex: "deliveryStatus",
      align: "center",
      render: (status: number) => getEnumLabel(DeliveryStatus, status),
    },
    {
      key: "deliveryDate",
      title: "Delivery Date",
      dataIndex: "deliveryDate",
      render: (date) => (date ? dayjs(date).format("DD-MM-YYYY") : ""),
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          {abilities.includes("order:update-delivery-status") && (
            <Button
              onClick={() => navigate(`/orders/${id}/update-delivery-status`)}
            >
              <EditOutlined />
            </Button>
          )}
          <Button onClick={() => showHistories(id)}>
            <HistoryOutlined />
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={data?.data}
        rowKey="id"
        pagination={{
          current: params.page,
          pageSize: defaultPageSize,
          total: data?.meta?.total,
        }}
        onChange={handleTableChange}
      />
      <Modal
        className="max-w-8/11"
        title="Delivery Status History"
        open={selectedOrder !== undefined}
        footer={() => (
          <Button onClick={() => setSelectedOrder(undefined)}>Close</Button>
        )}
      >
        <ul>
          {selectedOrder?.deliveryStatusHistories?.map((history) => (
            <li key={history.id}>
              <span className="font-bold">
                {dayjs(history.createdAt).format("DD-MM-YYYY HH:mm:ss")}
              </span>{" "}
              User <span className="font-bold">{history.user?.name}</span>{" "}
              changed status from{" "}
              <span className="font-bold">
                {getEnumLabel(DeliveryStatus, history.beforeStatus)}
              </span>{" "}
              to{" "}
              <span className="font-bold">
                {getEnumLabel(DeliveryStatus, history.afterStatus)}
              </span>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
