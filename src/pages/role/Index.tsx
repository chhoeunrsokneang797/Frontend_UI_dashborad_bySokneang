import { useQuery } from "@tanstack/react-query";
import type { Role } from "../../types";
import { Button, Space, Table, TableProps } from "antd";
import { getAllRole } from "../../requests/role";
import { useNavigate } from "react-router";
import { LockOutlined } from "@ant-design/icons";
import { profileStore } from "../../stores/profileStore";
import EditButton from "../../components/EditButton";
import DeleteButton from "../../components/DeleteButton";
import Loading from "../../components/Loading";
import { ActiveStatus } from "../../enums/activeStatus";
import { getEnumLabel } from "../../util";

export default function RoleIndex() {
  const navigate = useNavigate();
  const { profile } = profileStore();

  const { data, isPending, refetch } = useQuery({
    queryKey: ["role"],
    queryFn: getAllRole,
  });

  const abilities = profile?.abilities || [];

  if (isPending) {
    return <Loading />;
  }
  const columns: TableProps<Role>["columns"] = [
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
      key: "status",
      title: "Status",
      dataIndex: "status",
      align: "center",
      render: (status: number) => getEnumLabel(ActiveStatus, status),
    },

    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          { abilities.includes("role:update") && <EditButton onClick={ () => navigate(`/roles/${id}/edit`) } /> }
          { abilities.includes("role:set-abilities") && (
            <Button variant="outlined" color="green" onClick={ () => navigate(`/roles/${id}/set-abilities`) }>
              <LockOutlined />
            </Button>
          ) }
          { abilities.includes("role:delete") && <DeleteButton url={ `/roles/${id}` } onDelete={ refetch } /> }
        </Space>
      ),
    },
  ];

  return (
    <div className="main-page-header">
      { abilities.includes("user:create") && (
        <div className="m-3 text-end">
          <Button onClick={ () => navigate("/roles/create") }>Create</Button>
        </div>
      ) }
      <Table dataSource={ data?.data } className="" columns={ columns } rowKey="id" />
    </div>
  );
}
