import { useQuery } from "@tanstack/react-query";
import { Role, User } from "../../types";
import { Button, Image, Modal, Space, Spin, Table, TableProps } from "antd";
import { getAllUser } from "../../requests/user";
import { useNavigate } from "react-router";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import { request } from "../../util/request";

export default function UserPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["user"],
    queryFn: getAllUser,
  });
  const abilities = profile?.abilities || [];
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const handleDelete = (id: number) => {
    Modal.confirm({
      centered: true,
      okType: "danger",
      title: "Are you sure you want to delete this user?",
      onOk: async () => {
        const res = await request<User>({
          url: `/users/${id}`,
          method: "DELETE",
        });
        if (res.error) {
          Modal.error({
            title: "Error",
            content: "Failed to delete purchase. Please try again later.",
          });
          return;
        }
        Modal.success({
          title: "Success",
          content: "Purchase deleted successfully.",
        });
        refetch();
      },
    });
  };
  const columns: TableProps<User>["columns"] = [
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
      key: "address",
      title: "Address",
      dataIndex: "address",
    },
    {
      key: "phone",
      title: "Phone",
      dataIndex: "phone",
    },
    {
      key: "statusText",
      title: "Status",
      dataIndex: "statusText",
    },

    {
      key: "image",
      title: "Image",
      dataIndex: "image",
      render: (image: string | null) => <Image src={image ?? defaultImage} width={80} alt="" />,
    },
    {
      key: "role",
      title: "Role",
      dataIndex: "role",
      render: (role: Role) => role.name,
    },
    {
      key: "id",
      dataIndex: "id",
      title: "Actions",
      render: (id: number) => {
        return (
          <Space>
            {abilities.includes("user:update") && (
              <Button
                onClick={() => {
                  navigate("/users/edit/" + id);
                }}
                variant="outlined"
              >
                <EditOutlined />
              </Button>
            )}
            {abilities.includes("user:delete") && (
              <Button onClick={() => handleDelete(id)} danger variant="outlined">
                <DeleteOutlined />
              </Button>
            )}
          </Space>
        );
      },
      align: "center",
    },
  ];
  return (
    <div className="main-page-header">
      {abilities.includes("user:create") && (
        <div className="m-3 text-end">
          <Button onClick={() => navigate("/users/create")}>Create</Button>
        </div>
      )}
      <Table dataSource={data?.data} columns={columns} />
    </div>
  );
}
