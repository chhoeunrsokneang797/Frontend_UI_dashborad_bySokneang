import { useQuery } from "@tanstack/react-query";
import { Table, TableProps } from "antd";
import Loading from "../../components/Loading";
import { ApplyShop } from "../../types";
import { getAllApplyShop } from "../../requests/apply-shop";

export default function ApplyShopIndex() {
  const applyshopQuery = useQuery({
    queryKey: ["applyshops"],
    queryFn: () => getAllApplyShop(),
  });

  const applyshops = applyshopQuery?.data?.data;

  const columns: TableProps<ApplyShop>["columns"] = [
    {
      key: "name",
      title: "Name",
      dataIndex: "name",
    },

    {
      key: "email",
      title: "Email",
      dataIndex: "email",
    },
    {
      key: "message",
      title: "Message",
      dataIndex: "message",
    },
  ];

  if (applyshopQuery.isPending) {
    return <Loading />;
  }

  return (
    <div className="main-page-header">
      <Table
        columns={columns}
        dataSource={applyshops}
        rowKey="id"
        loading={applyshopQuery.isPending}
      />
    </div>
  );
}
