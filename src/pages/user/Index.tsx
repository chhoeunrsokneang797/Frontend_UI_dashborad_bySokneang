import { useSuspenseQuery } from "@tanstack/react-query";
import { Role, User } from "../../types";
import { Button, Image, Space, Spin, Table, TableProps } from "antd";
import { config } from "../../util/config";
import { getAllUser } from "../../requests/user";
import { useNavigate } from "react-router";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";

export default function UserPage() {
  const navigate = useNavigate();
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["user"],
    queryFn: getAllUser,
  });
  const users = data.data ?? [];

  if (isPending) {
    return <Spin fullscreen={true} />;
  }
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
      title: "image",
      dataIndex: "image",
      render: (image: string | null) => {
        const src =
          image == null
            ? "/assets/images/no-image.jpg"
            : config.imagePath + image;
        return <Image src={src} width={80} alt="" />;
      },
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
            <Button
              onClick={() => {
                navigate("/users/edit/" + id);
              }}
              variant="outlined"
            >
              <EditOutlined />
            </Button>
            <Button onClick={() => {}} danger variant="outlined">
              <DeleteOutlined />
            </Button>
          </Space>
        );
      },
      align: "center",
    },
  ];
  return (
    <div className="main-page-header">
      <Table dataSource={users} columns={columns} />
    </div>
  );
}
