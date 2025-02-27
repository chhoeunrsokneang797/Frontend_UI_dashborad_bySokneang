import { useSuspenseQuery } from "@tanstack/react-query";
import { getAllAbilities } from "../../requests/ablity";
import MainPage from "../../layouts/MainPage";
import { Button, Space, Table, TableProps } from "antd";
import { Ability } from "../../types";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";

export default function AbilityPage() {
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["ability"],
    queryFn: getAllAbilities,
  });
  const navigate = useNavigate();
  const handleDelete = (id: number) => {
    console.log(id);
  };
  console.log(data);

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
            <Button
              onClick={() => {
                navigate("/abilities/edit/" + id);
              }}
              variant="outlined"
            >
              <EditOutlined />
            </Button>
            <Button onClick={() => handleDelete(id)} danger variant="outlined">
              <DeleteOutlined />
            </Button>
          </Space>
        );
      },
      align: "center",
    },
  ];
  return (
    <MainPage loading={isPending}>
      <div className="text-end my-3 p-3">
        <Button
          type="primary"
          onClick={() => {
            navigate("/abilities/create");
          }}
        >
          Create
        </Button>
      </div>
      <Table dataSource={data} columns={columns} pagination={{}} />
    </MainPage>
  );
}
