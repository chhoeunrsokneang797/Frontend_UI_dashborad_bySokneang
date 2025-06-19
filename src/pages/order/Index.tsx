import {
  Button,
  DatePicker,
  Divider,
  Form,
  Image,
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
  PrinterOutlined,
} from "@ant-design/icons";
import Loading from "../../components/Loading";
import { useEffect, useState } from "react";
import {
  getDefaultQueryParams,
  getEnumLabel,
  getOptionFromEnum,
} from "../../util";
import { DeliveryStatus } from "../../enums/deliveryStatus";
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
  const [showHistories, setShowHistories] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [params, setParams] = useState<Params>({
    page: 1,
    withProduct: true,
    withUser: true,
    withDeliveryStatusHistories: true,
  });
  const { data, isPending, refetch } = useQuery({
    queryKey: ["orders", params],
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
      title: "Customer",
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
      key: "productCode",
      title: "Product Code",
      dataIndex: "product",
      render: (product: Product) => product?.code,
    },
    {
      key: "orderDate",
      title: "Order Date",
      dataIndex: "orderDate",
      render: (date) => dayjs(date).format("DD-MM-YYYY"),
      minWidth: 110,
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
      align: "center",
    },
    {
      key: "paymentDate",
      title: "Payment Date",
      dataIndex: "paymentDate",
      render: (date) => (date ? dayjs(date).format("DD-MM-YYYY") : ""),
      minWidth: 110,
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
      minWidth: 110,
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number, record: Order) => (
        <Space>
          { abilities.includes("order:update-delivery-status") && record.deliveryStatus != DeliveryStatus.Completed && (
            <Button
              title="Update Delivery Status"
              size="small"
              color="blue"
              variant="solid"
              onClick={ () => navigate(`/orders/${id}/update-delivery-status`) }
            >
              <EditOutlined />
            </Button>
          ) }
          { abilities.includes("order:payment") && !record.paymentDate && (
            <Button
              title="Payment"
              size="small"
              color="green"
              variant="solid"
              onClick={ () => navigate(`/orders/${id}/payment`) }>
              <DollarOutlined />
            </Button>
          ) }
          <Button
            title="History"
            size="small"
            color="default"
            variant="solid"
            onClick={ () => {
              setSelectedOrder(record);
              setShowHistories(true);
            } }>
            <HistoryOutlined />
          </Button>
          <Button
            title="Detail"
            size="small"
            color="purple"
            variant="solid"
            onClick={ () => {
              setSelectedOrder(record);
              setShowDetail(true);
            } }>
            <PrinterOutlined />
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
  const total = (order?: Order) => {
    if (!order) return 0;
    const total = order.quantity * order.price
    const deliveryFee = Number(order.deliveryFee) || 0;
    return total + deliveryFee;
  }
  return (
    <>
      <Form
        initialValues={ {
          id: params.id,
          deliveryStatus: params.deliveryStatus
            ? Number(params.deliveryStatus)
            : undefined,
          orderDate: params.orderDate ? dayjs(params.orderDate) : "",
        } }
        onFinish={ onFinish }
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
                options={ getOptionFromEnum(DeliveryStatus) }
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
        columns={ columns }
        dataSource={ data?.data }
        rowKey="id"
        pagination={ {
          current: params.page,
          pageSize: defaultPageSize,
          total: data?.meta?.total,
        } }
        onChange={ handleTableChange }
      />

      <Modal
        title="Order Detail"
        open={ selectedOrder !== undefined && showDetail }
        onCancel={ () => {
          setSelectedOrder(undefined);
          setShowDetail(false);
        } }
        footer={ null }
      >
        <div>
          <div className="flex items-center gap-3">
            <Image
              width={ 80 }
              src={ selectedOrder?.product?.images[0] }
            />
            <h6 className="font-semibold">{ selectedOrder?.product?.name }</h6>
          </div>
          <Divider style={ { borderColor: "#000", margin: "10px 0px" } } dashed />
          <h6 className="font-semibold">Payment</h6>
          <ul className="list-disc list-inside">
            <li><span className="font-medium">Unit Price : </span>{ selectedOrder?.price }</li>
            <li><span className="font-medium">Quantity : </span>{ selectedOrder?.quantity }</li>
            <li><span className="font-medium">Delivery : </span>{ selectedOrder?.deliveryFee }</li>
            <li><span className="font-medium">Total : </span>{ total(selectedOrder) }</li>
            {
              selectedOrder?.paymentDate &&
              <li>
                <span className="font-medium">Paid Date : </span>{ dayjs(selectedOrder?.paymentDate).format("DD-MM-YYYY") }
                { selectedOrder.image && <Image src={ selectedOrder?.image } alt="Payment" className="w-28 h-28" /> }
              </li>
            }
          </ul>
          <Divider style={ { borderColor: "#000", margin: "10px 0px" } } dashed />
          <h6 className="font-semibold">Delivery Address</h6>
          <ul className="list-disc list-inside">
            <li><span className="font-medium">Name : </span>{ selectedOrder?.address?.name }</li>
            <li><span className="font-medium">Phone : </span>{ selectedOrder?.address?.phone }</li>
            { selectedOrder?.address?.email && <li><span className="font-medium">Email : </span>{ selectedOrder?.address?.email }</li> }
            <li><span className="font-medium">Province : </span>{ selectedOrder?.address?.province }</li>
            <li><span className="font-medium">District : </span>{ selectedOrder?.address?.district }</li>
            { selectedOrder?.address?.commune &&
              <li><span className="font-medium">Commune : </span>{ selectedOrder?.address?.commune }</li>
            }
            { selectedOrder?.address?.village &&
              <li><span className="font-medium">Village : </span>{ selectedOrder?.address?.village }</li>
            }
            { selectedOrder?.address?.street &&
              <li><span className="font-medium">Street : </span>{ selectedOrder?.address?.street }</li>
            }
            { selectedOrder?.address?.home &&
              <li><span className="font-medium">Home : </span>{ selectedOrder?.address?.home }</li>
            }
            { selectedOrder?.address?.building &&
              <li><span className="font-medium">Building : </span>{ selectedOrder?.address?.building }</li>
            }
            { selectedOrder?.address?.postCode &&
              <li><span className="font-medium">Post Code : </span>{ selectedOrder?.address?.postCode }</li>
            }
          </ul>
        </div>
      </Modal>

      <Modal
        className="max-w-8/11"
        title="Delivery Status History"
        open={ selectedOrder !== undefined && showHistories }
        onCancel={ () => {
          setSelectedOrder(undefined);
          setShowHistories(false);
        } }
        footer={ null }
      >
        <ul className="list-disc list-inside">
          { selectedOrder?.deliveryStatusHistories?.map((history) => (
            <li key={ history.id }>
              <span className="font-bold">
                { dayjs(history.createdAt).format("DD-MM-YYYY HH:mm:ss") + " " }
              </span>
              User<span className="font-bold">{ " " + history.user?.name + " " }</span>
              changed status from
              <span className="font-bold">
                { " " + getEnumLabel(DeliveryStatus, history.beforeStatus) + " " }
              </span>
              to
              <span className="font-bold">
                { " " + getEnumLabel(DeliveryStatus, history.afterStatus) + "." }
              </span>
            </li>
          )) }
        </ul>
      </Modal>
    </>
  );
}
