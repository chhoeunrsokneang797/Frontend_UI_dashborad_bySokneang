import { Spin, Table, TableProps } from "antd";
import { useQuery } from "@tanstack/react-query";
import { getAllOrder } from "../../requests/order";
import { Order } from "../../types";
import dayjs from "dayjs";
export default function OrderPage() {
  const { data, isPending } = useQuery({
    queryKey: ["orders"],
    queryFn: getAllOrder,
  });
  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  const columns: TableProps<Order>["columns"] = [
    {
      key: "userId",
      title: "User",
      dataIndex: "userId",
    },
    {
      key: "productId",
      title: "Product",
      dataIndex: "productId",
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
    },

    {
      key: "paymentType",
      title: "Payment Type",
      dataIndex: "paymentType",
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
    },
    {
      key: "deliveryDate",
      title: "Delivery Date",
      dataIndex: "deliveryDate",
      render: (date) => (date ? dayjs(date).format("DD-MM-YYYY") : ""),
    },
  ];
  return <Table columns={columns} dataSource={data?.data} rowKey="id" />;
}
