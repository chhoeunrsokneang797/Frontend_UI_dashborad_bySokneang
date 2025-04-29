import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { profileStore } from "../../stores/profileStore";
import { Table, TableProps, Space, Button, TablePaginationConfig } from "antd";

import EditButton from "../../components/EditButton";
import DeleteButton from "../../components/DeleteButton";
import Loading from "../../components/Loading";
import { getAllPromotion } from "../../requests/promotion";
import { Promotion } from "../../types";
import dayjs from "dayjs";
import { LockOutlined } from "@ant-design/icons";
import { useState } from "react";

export default function PromotionPange() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const [query, setQuery] = useState({
    page: 1,
  })
  const promotionQuery = useQuery({
    queryKey: ["promotions", query],
    queryFn: () => getAllPromotion({ ...query }),
  });
  const promotion = promotionQuery.data?.data || [];
  const abilities = profile?.abilities || [];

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
      render: (discount: number) => <span>{ discount } %</span>,
      align: "center",
    },

    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          { abilities.includes("promotion:update") && (
            <EditButton onClick={ () => navigate(`/promotions/${id}/edit`) } />
          ) }
          { abilities.includes("promotion:set-products") && (
            <Button
              variant="outlined"
              color="green"
              onClick={ () => navigate(`/promotions/${id}/set-products`) }
            >
              <LockOutlined />
            </Button>
          ) }
          { abilities.includes("promotion:delete") && (
            <DeleteButton
              url={ `/promotions/${id}` }
              onDelete={ () => promotionQuery.refetch() }
            />
          ) }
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

  return (
    <div className="main-page-header">
      <Table
        columns={ columns }
        dataSource={ promotion }
        rowKey="id"
        loading={ promotionQuery.isPending }
        pagination={ {
          current: query.page,
          total: promotionQuery.data?.meta?.total,
        } }
        onChange={ handleTableChange }
      />
    </div>
  );
}
