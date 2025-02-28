import { useSuspenseQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Role } from "../../types";
import { Button, Space, Table, Spin, TableProps } from "antd";
import { CiEdit } from "react-icons/ci";
import { MdOutlineDelete } from "react-icons/md";
import { useNavigate } from "react-router";

export default function RoleIndex() {
  const navigate = useNavigate();
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["role"],
    queryFn: async () => {
      const res = await request<Role[]>({
        url: "/roles",
      });
      if (res.error) {
        throw new Error("Failed to fetch brands");
      }

      return res;
    },
  });

  // const handleEdit = (id: number) => {
  //   console.log(id);
  // };
  const handleDelete = (id: number) => {
    console.log(id);
  };

  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const roles = data.data ?? [];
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
            type="primary"
            onClick={() => navigate("/roles/edit/" + id)}
            style={{ backgroundColor: "#fff", marginLeft: "-30px" }}
          >
            <CiEdit
              style={{
                fontSize: "26px",
                fontWeight: "700",
                color: "#EF5618",
              }}
            />
          </Button>
          <Button
            danger
            type="primary"
            onClick={() => handleDelete(id)}
            style={{ backgroundColor: "#fff", marginLeft: "-10px" }}
          >
            <MdOutlineDelete
              style={{
                fontSize: "26px",
                fontWeight: "700",
                color: "#EF5618",
                marginLeft: "-10px",
              }}
            />
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="main-page-header">
      <Table dataSource={roles} className="" columns={columns} />
    </div>
  );
}
