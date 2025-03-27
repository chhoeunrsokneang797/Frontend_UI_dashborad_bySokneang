import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { getAllFeature } from "../../requests/feature";
import { profileStore } from "../../stores/profileStore";
import { Table, TableProps, Space, Button } from "antd";
import type { Feature } from "../../types";
import EditButton from "../../components/EditButton";
import DeleteButton from "../../components/DeleteButton";
import Loading from "../../components/Loading";

export default function FeatureIndex() {
  const navigate = useNavigate();
  const { profile } = profileStore();

  const featureQuery = useQuery({
    queryKey: ["features"],
    queryFn: getAllFeature,
  });
  const feature = featureQuery.data?.data || [];
  const abilities = profile?.abilities || [];

  const columns: TableProps<Feature>["columns"] = [
    {
      key: "name",
      title: "Name",
      dataIndex: "name",
    },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },

    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          { abilities.includes("feature:update") && (
            <EditButton onClick={ () => navigate(`/features/${id}/edit`) } />
          ) }
          { abilities.includes("feature:delete") && (
            <DeleteButton
              url={ `/features/${id}` }
              onDelete={ () => featureQuery.refetch() }
            />
          ) }
        </Space>
      ),
    },
  ];

  if (featureQuery.isPending) {
    return <Loading />;
  }

  return (
    <div className="main-page-header">
      {/* { abilities.includes("user:create") && ( */ }
      <div className="m-3 text-end">
        <Button onClick={ () => navigate("/features/create") }>Create</Button>
      </div>
      {/* // ) } */ }
      <Table
        columns={ columns }
        dataSource={ feature }
        rowKey="id"
        loading={ featureQuery.isPending }
      />
    </div>
  );
}
