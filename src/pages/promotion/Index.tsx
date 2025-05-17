import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { profileStore } from "../../stores/profileStore";
import {
  Table,
  TableProps,
  Space,
  Button,
  TablePaginationConfig,
  Form,
  Input,
  Select,
} from "antd";

import EditButton from "../../components/EditButton";
import DeleteButton from "../../components/DeleteButton";
import Loading from "../../components/Loading";
import { getAllPromotion } from "../../requests/promotion";
import { Promotion } from "../../types";
import dayjs from "dayjs";
import { LockOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { getDefaultQueryParams } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
type Search = {
  activeStatus?: ActiveStatus;
  name?: string;
};
type Params = Search & {
  page: number;
  withProducts?: boolean;
  withUsers?: boolean;
  isActive?: boolean;
  withDeliveryStatusHistories: true;
};
export default function PromotionPange() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const [params, setParams] = useState<Params>({
    page: 1,
    withProducts: true,
    withUsers: true,
    withDeliveryStatusHistories: true,
  });
  const [query, setQuery] = useState({
    page: 1,
    withProducts: true,
    withInActive: true,
  });
  const promotionQuery = useQuery({
    queryKey: ["promotions", query],
    queryFn: () => getAllPromotion({ ...query }),
  });
  const promotion = promotionQuery.data?.data || [];
  const abilities = profile?.abilities || [];
  useEffect(() => {
    if (promotionQuery.data?.links && promotionQuery.data.meta) {
      const allParams = getDefaultQueryParams<Search>(
        promotionQuery.data.links.first
      );
      setParams((prev) => ({
        ...prev,

        page: promotionQuery.data.meta?.current_page ?? 1,
        activeStatus: allParams.activeStatus,
        name: allParams.name,
      }));
    }
  }, [promotionQuery.data]);

  const columns: TableProps<Promotion>["columns"] = [
    {
      key: "name",
      title: "Name",
      dataIndex: "name",
    },

    {
      key: "startDate",
      title: "StartDate",
      dataIndex: "startDate",
      render: (startDate: string) => dayjs(startDate).format("DD-MM-YYYY"),
    },
    {
      key: "endDate",
      title: "EndDate",
      dataIndex: "endDate",
      render: (endDate: string) => dayjs(endDate).format("DD-MM-YYYY"),
    },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "discount",
      title: "Discount",
      dataIndex: "discount",
      render: (discount: number) => <span>{discount} %</span>,
      align: "center",
    },

    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          {abilities.includes("promotion:update") && (
            <EditButton onClick={() => navigate(`/promotions/${id}/edit`)} />
          )}
          {abilities.includes("promotion:set-products") && (
            <Button
              variant="outlined"
              color="green"
              onClick={() => navigate(`/promotions/${id}/set-products`)}
            >
              <LockOutlined />
            </Button>
          )}
          {abilities.includes("promotion:delete") && (
            <DeleteButton
              url={`/promotions/${id}`}
              onDelete={() => promotionQuery.refetch()}
            />
          )}
        </Space>
      ),
    },
  ];

  if (promotionQuery.isPending) {
    return <Loading />;
  }
  function handleTableChange(pagination: TablePaginationConfig) {
    const { current } = pagination;
    if (current !== undefined && current !== query.page) {
      setQuery((prev) => ({
        ...prev,
        page: current,
      }));
      promotionQuery.refetch();
    }
  }
  function onFinish(values: Search) {
    setQuery({ ...query, ...values, page: 1 }); // Reset to first page on search
    promotionQuery.refetch();
  }
  return (
    <div className="main-page-header">
      <Form
        initialValues={{
          name: params.name || "",
          activeStatus: params.activeStatus,
        }}
        onFinish={onFinish}
        name="Search Promotion"
        layout="vertical"
      >
        <div className="my-3">
          <div className="grid gap-3 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Form.Item<Search> label="Name" name="name">
              <Input placeholder="name..." />
            </Form.Item>

            <Form.Item<Search> label="Status" name="activeStatus">
              <Select
                options={[
                  { label: "Active", value: ActiveStatus.Active },
                  { label: "Inactive", value: ActiveStatus.Inactive },
                ]}
                placeholder="Select status..."
                allowClear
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
        dataSource={promotion}
        rowKey="id"
        loading={promotionQuery.isPending}
        pagination={{
          current: query.page,
          total: promotionQuery.data?.meta?.total,
        }}
        onChange={handleTableChange}
      />
    </div>
  );
}
