import { useQuery } from "@tanstack/react-query";
import { getAllAbilities } from "../../requests/ablity";
import { Button, Space, Spin, Table, TableProps } from "antd";
import { Ability } from "../../types";
import { useNavigate } from "react-router";
import { profileStore } from "../../stores/profileStore";
import EditButton from "../../components/EditButton";
import DeleteButton from "../../components/DeleteButton";

export default function AbilityPage() {
  const { data, isPending, refetch } = useQuery({
    queryKey: ["ability"],
    queryFn: getAllAbilities,
  });
  const navigate = useNavigate();
  const { profile } = profileStore();
  const abilities = profile?.abilities || [];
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
              <EditButton
                onClick={() => {
                  navigate("/abilities/edit/" + id);
                }}
              />
            )}
            {abilities.includes("ability:delete") && <DeleteButton url={`/abilities/${id}`} onDelete={() => refetch()} />}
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
