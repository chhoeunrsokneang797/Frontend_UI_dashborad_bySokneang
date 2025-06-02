import {
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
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
import {
  DollarOutlined,
  EditOutlined,
  HistoryOutlined,
} from "@ant-design/icons";
import Loading from "../../components/Loading";
import { useEffect, useState } from "react";
import {
  getDefaultQueryParams,
  getEnumLabel,
  getOptionFromEnum,
} from "../../util";
import { DeliveryStatus } from "../../enums/deliveryStatus";
import { PaymentType } from "../../enums/paymentType";
import { defaultPageSize } from "../../constants";

type Search = {
  id?: number;
  orderDate?: string;
  deliveryStatus?: number;
};
type Params = Search & {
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
  useEffect(() => {
    if (data?.links && data.meta) {
      const allParams = getDefaultQueryParams<Params>(data.links.first);
      setParams((prev) => ({
        ...prev,
        page: data.meta?.current_page ?? 1,
        withDeliveryStatusHistories: true,
        id: allParams?.id,
        deliveryStatus: allParams.deliveryStatus
          ? Number(allParams.deliveryStatus)
          : undefined,
        orderDate: allParams.orderDate
          ? dayjs(allParams.orderDate).format("YYYY-MM-DD")
          : "",
      }));
    }
  }, [data?.links, data?.meta]);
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
      title: "Name",
      dataIndex: "user",
      render: (user: User) => user?.name ?? "",
    },
    {
      key: "phone",
      title: "Phone",
      dataIndex: "user",
      render: (user: User) => user?.phone ?? "",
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
      render: (id: number, record: Order) => (
        <Space>
          {abilities.includes("order:update-delivery-status") && (
            <Button
              onClick={() => navigate(`/orders/${id}/update-delivery-status`)}
            >
              <EditOutlined />
            </Button>
          )}
          {abilities.includes("order:payment") && !record.paymentDate && (
            <Button onClick={() => navigate(`/orders/${id}/payment`)}>
              <DollarOutlined />
            </Button>
          )}
          <Button onClick={() => showHistories(id)}>
            <HistoryOutlined />
          </Button>
        </Space>
      ),
    },
  ];
  function onFinish(values: Params) {
    const orderDate = values.orderDate
      ? dayjs(values.orderDate).format("YYYY-MM-DD")
      : "";
    setParams({ ...params, ...values, page: 1, orderDate }); // Reset to first page on search
    refetch();
  }
  return (
    <>
      <Form
        initialValues={{
          id: params.id,
          deliveryStatus: params.deliveryStatus
            ? Number(params.deliveryStatus)
            : undefined,
          orderDate: params.orderDate ? dayjs(params.orderDate) : "",
        }}
        onFinish={onFinish}
        name="Search Product"
        layout="vertical"
      >
        <div className="my-3">
          <div className="grid gap-3 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Form.Item<Search> label="Order Id" name="id">
              <Input placeholder="Order Id..." />
            </Form.Item>

            <Form.Item<Search> label="Delivery Status" name="deliveryStatus">
              <Select
                options={getOptionFromEnum(DeliveryStatus)}
                placeholder="Select delivery status type..."
                allowClear
              />
            </Form.Item>
            <Form.Item<Search> label="Order Date" name="orderDate">
              <DatePicker
                className="w-full"
                placeholder="Order Date..."
                format="DD-MM-YYYY"
              />
            </Form.Item>
          </div>
          <div className="ml-3 mt-4">
            <Button htmlType="submit" type="primary">
              Search
            </Button>
          </div>
        </div>
      </Form>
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
              </span>
              User <span className="font-bold">{history.user?.name}</span>
              changed status from
              <span className="font-bold">
                {getEnumLabel(DeliveryStatus, history.beforeStatus)}
              </span>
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
