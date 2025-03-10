import { useQuery } from "@tanstack/react-query";
import { getAllAbilities } from "../../requests/ablity";
import { Button, Space, Spin, Table, TableProps } from "antd";
import { Ability } from "../../types";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { profileStore } from "../../stores/profileStore";

export default function AbilityPage() {
  const { data, isPending } = useQuery({
    queryKey: ["ability"],
    queryFn: getAllAbilities,
  });
  const navigate = useNavigate();
  const { profile } = profileStore();
  const abilities = profile?.abilities || [];
  const handleDelete = (id: number) => {
    console.log(id);
  };
  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  const columns: TableProps<Ability>["columns"] = [
    {
      key: "action",
      dataIndex: "action",
      title: "Ability",
      render: (ability: string) => {
        const [resource, action] = ability.split(":");
        return (
          <Space>
            <span className="font-semibold">{resource}</span>
            <span>{`(${action})`}</span>
          </Space>
        );
      },
    },
    {
      key: "id",
      dataIndex: "id",
      title: "Actions",
      render: (id: number) => {
        return (
          <Space>
            {abilities.includes("ability:update") && (
              <Button
                onClick={() => {
                  navigate("/abilities/edit/" + id);
                }}
                variant="outlined"
              >
                <EditOutlined />
              </Button>
            )}
            {abilities.includes("ability:delete") && (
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
    <main>
      {abilities.includes("user:create") && (
        <div className="m-3 text-end">
          <Button onClick={() => navigate("/roles/create")}>Create</Button>
        </div>
      )}
      <Table dataSource={data?.data} columns={columns} pagination={{}} />
    </main>
  );
}
