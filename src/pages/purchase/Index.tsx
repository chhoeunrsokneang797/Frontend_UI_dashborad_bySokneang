import {
  Button,
  DatePicker,
  Form,
  Select,
  Space,
  Table,
  TablePaginationConfig,
  TableProps,
} from "antd";
import { useQuery } from "@tanstack/react-query";
import type { Product, Purchase, User } from "../../types";
import { useNavigate } from "react-router";
import { getAllPurchase } from "../../requests/purchase";
import { profileStore } from "../../stores/profileStore";
import dayjs from "dayjs";
import DeleteButton from "../../components/DeleteButton";
import EditButton from "../../components/EditButton";
import Loading from "../../components/Loading";
import {
  getDefaultQueryParams,
  getEnumLabel,
  getOptionFromEnum,
} from "../../util";
import { PaymentType } from "../../enums/paymentType";
import { defaultPageSize } from "../../constants";
import { useEffect, useState } from "react";

type Search = {
  paymentType?: boolean;
  purchaseDate?: string;
  paymentDate?: string;
};
type Params = Search & {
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
  useEffect(() => {
    if (data?.links && data.meta) {
      const allParams = getDefaultQueryParams<Params>(data.links.first);
      setParams((prev) => ({
        ...prev,
        page: data.meta?.current_page ?? 1,
        withProduct: true,
        withUser: true,
        paymentType: allParams.paymentType ? allParams.paymentType : undefined,
        PaymentDate: allParams.paymentDate
          ? dayjs(allParams.purchaseDate).format("YYYY-MM-DD")
          : undefined,
        purchaseDate: allParams.purchaseDate
          ? dayjs(allParams.purchaseDate).format("YYYY-MM-DD")
          : undefined,
      }));
    }
  }, [data?.links, data?.meta]);
  if (isPending) {
    return <Loading />;
  }
  function onFinish(values: Params) {
    const purchaseDate = values.purchaseDate
      ? dayjs(values.purchaseDate).format("YYYY-MM-DD")
      : "";
    const paymentDate = values.paymentDate
      ? dayjs(values.paymentDate).format("YYYY-MM-DD")
      : "";

    setParams({
      ...params,
      ...values,
      page: 1,
      paymentDate,
      purchaseDate,
    }); // Reset to first page on search
    refetch();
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
          {abilities.includes("purchase:update") && (
            <EditButton onClick={() => navigate(`/purchases/${id}/edit`)} />
          )}
          {abilities.includes("purchase:delete") && (
            <DeleteButton url={`/purchases/${id}`} onDelete={() => refetch()} />
          )}
        </Space>
      ),
    },
  ];
  return (
    <>
      <Form
        initialValues={{
          paymentType: params.paymentType,
          purchaseDate: params.purchaseDate
            ? dayjs(params.purchaseDate)
            : undefined,

          paymentDate: params.paymentDate
            ? dayjs(params.paymentDate)
            : undefined,
        }}
        onFinish={onFinish}
        name="Search Purchase"
        layout="vertical"
      >
        <div className="my-3">
          <div className="grid gap-3 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Form.Item<Search> label="Payment Type" name="paymentType">
              <Select
                options={getOptionFromEnum(PaymentType)}
                placeholder="Select payment type..."
                allowClear
              />
            </Form.Item>
            <Form.Item<Search> label="Purchase Date" name="purchaseDate">
              <DatePicker
                className="w-full"
                placeholder="Purchase Date..."
                format="DD-MM-YYYY"
              />
            </Form.Item>
            <Form.Item<Search> label="Payment Date" name="paymentDate">
              <DatePicker
                className="w-full"
                placeholder="paymentDate..."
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
        rowKey="id"
        dataSource={data?.data}
        pagination={{
          current: params.page,
          pageSize: defaultPageSize,
          total: data?.meta?.total,
        }}
        onChange={handleTableChange}
      />
    </>
  );
}
