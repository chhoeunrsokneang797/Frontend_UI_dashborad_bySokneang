import { useQuery } from "@tanstack/react-query";
import { Role } from "../../types";
import { Button, Space, Table, Spin, TableProps, Modal } from "antd";
import { getAllRole } from "../../requests/role";
import { useNavigate } from "react-router";
import { DeleteOutlined, EditOutlined, LockOutlined } from "@ant-design/icons";
import { request } from "../../util/request";

export default function RoleIndex() {
  const navigate = useNavigate();

  const { data, isPending, refetch } = useQuery({
    queryKey: ["role"],
    queryFn: getAllRole,
  });

  const handleDelete = (id: number) => {
    Modal.confirm({
      centered: true,
      okType: "danger",
      title: "Are you sure you want to delete this role?",
      onOk: async () => {
        const res = await request<Role>({
          url: `/roles/${id}`,
          method: "DELETE",
        });
        if (res.error) {
          Modal.error({
            title: "Error",
            content: "Failed to delete role. Please try again later.",
          });
          return;
        }
        Modal.success({
          title: "Success",
          content: "Role deleted successfully.",
        });
        refetch();
      },
    });
  };

  if (isPending) {
    return <Spin fullscreen={true} />;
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
      key: "statusText",
      title: "Status",
      dataIndex: "statusText",
    },

    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          <Button
            variant="outlined"
            onClick={() => navigate("/roles/edit/" + id)}
          >
            <EditOutlined />
          </Button>

          <Button
            variant="outlined"
            color="green"
            onClick={() => navigate("/roles/abilities/" + id)}
          >
            <LockOutlined />
          </Button>
          <Button
            variant="outlined"
            color="danger"
            onClick={() => handleDelete(id)}
          >
            <DeleteOutlined />
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="main-page-header">
      <div className="text-end m-3">
        <Button type="primary" onClick={() => navigate("/roles/create")}>
          Create
        </Button>
      </div>
      <Table dataSource={data?.data} className="" columns={columns} />
    </div>
  );
}
