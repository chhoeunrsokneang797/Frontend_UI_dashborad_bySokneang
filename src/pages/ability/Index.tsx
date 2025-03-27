import { useQuery } from "@tanstack/react-query";
import { getAllAbilities } from "../../requests/ablity";
import { Button, Space, Table, TableProps } from "antd";
import type { Ability } from "../../types";
import { useNavigate } from "react-router";
import { profileStore } from "../../stores/profileStore";
import EditButton from "../../components/EditButton";
import DeleteButton from "../../components/DeleteButton";
import { ColumnFilterItem } from "antd/es/table/interface";
import Loading from "../../components/Loading";

export default function AbilityPage() {
  const { data, isPending, refetch } = useQuery({
    queryKey: ["ability"],
    queryFn: getAllAbilities,
  });
  const navigate = useNavigate();
  const { profile } = profileStore();
  const abilities = profile?.abilities || [];
  if (isPending) {
    return <Loading />;
  }
  const uniqueResource: string[] = [];
  data?.data?.forEach((a) => {
    const resource = a.action.split(":")[0];
    if (!uniqueResource.includes(resource)) {
      uniqueResource.push(resource);
    }
  });

  const filterResource: ColumnFilterItem[] =
    uniqueResource.map((r) => ({
      text: r,
      value: r,
    })) ?? [];

  const columns: TableProps<Ability>["columns"] = [
    {
      key: "action",
      dataIndex: "action",
      title: "Ability",
      filters: filterResource,
      filterSearch: true,
      filterMode: "tree",
      onFilter: (value, record) => {
        const [resource] = record.action.split(":");
        return resource === value;
      },
      render: (ability: string) => {
        const [resource, action] = ability.split(":");
        return (
          <Space>
            <span className="font-semibold">{ resource }</span>
            <span>{ `(${action})` }</span>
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
            { abilities.includes("ability:update") && (
              <EditButton
                onClick={ () => {
                  navigate(`/abilities/${id}/edit`);
                } }
              />
            ) }
            { abilities.includes("ability:delete") && <DeleteButton url={ `/abilities/${id}` } onDelete={ () => refetch() } /> }
          </Space>
        );
      },
      align: "center",
    },
  ];

  return (
    <main>
      { abilities.includes("user:create") && (
        <div className="m-3 text-end">
          <Button onClick={ () => navigate("/abilities/create") }>Create</Button>
        </div>
      ) }
      <Table dataSource={ data?.data } columns={ columns } rowKey="id" />
    </main>
  );
}
