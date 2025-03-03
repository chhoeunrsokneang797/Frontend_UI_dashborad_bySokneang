import { Spin, Table, TableProps } from "antd";

// import { useNavigate } from "react-router";
// import { getAllOrder } from "../../requests/order";
// import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { getAllOrder } from "../../requests/order";
import { Order } from "../../types";
import { useNavigate } from "react-router";
import { formatDate } from "../../util";
export default function OrderPage() {
  const navigate = useNavigate();
  const { data, isPending } = useQuery({
    queryKey: ["orders"],
    queryFn: getAllOrder,
  });
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  console.log(data);

  const columns: TableProps<Order>["columns"] = [
    {
      key: "userId",
      title: "User",
      dataIndex: "userId",
    },
    {
      key: "productId",
      title: "product",
      dataIndex: "productId",
    },
    {
      key: "orderDate",
      title: "OrderDate",
      dataIndex: "orderDate",
      render: (date) => formatDate(date),
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
    },

    {
      key: "paymentType",
      title: "paymentType",
      dataIndex: "paymentType",
    },
    {
      key: "paymentDate",
      title: "paymentDate",
      dataIndex: "paymentDate",
      render: (date) => (date ? formatDate(date) : ""),
    },
    {
      key: "deliveryStatus",
      title: "DeliveryStatus",
      dataIndex: "deliveryStatus",
    },
    {
      key: "deliveryDate",
      title: "deliveryDate",
      dataIndex: "deliveryDate",
      render: (date) => (date ? formatDate(date) : ""),
    },
  ];
  return <Table columns={columns} dataSource={data?.data} />;
}
