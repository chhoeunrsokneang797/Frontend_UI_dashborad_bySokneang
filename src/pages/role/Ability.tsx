import { useQueries } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { Checkbox, Flex, Form, message, Spin, Table, TableProps } from "antd";
import { getAllAbilities } from "../../requests/ablity";
import { Ability, FormError } from "../../types";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useEffect, useMemo, useState } from "react";
import { request } from "../../util/request";
import DisplayErrorMessage from "../../components/DisplayFormError";
type AbilityGroupByResource = {
  resource: string;
  actions: Ability[];
};

export default function RoleAbilityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const roleId = Number(id);
  const [selectedAbilities, setSelectedAbilities] = useState<Ability[]>([]);
  const [roleAbilityQuery, abilityQuery] = useQueries({
    queries: [
      {
        queryKey: ["roles", roleId],
        queryFn: () => getAllAbilities({ roleId: roleId }),
      },
      {
        queryKey: ["roles"],
        queryFn: getAllAbilities,
      },
    ],
  });
  const abilities = useMemo(() => abilityQuery.data?.data ?? [], [abilityQuery.data]);
  const roleAbility = useMemo(
    () =>
      roleAbilityQuery.data?.data?.map((ablitiy) => {
        const [resource, action] = ablitiy.action.split(":");
        return {
          resource,
          action,
          id: ablitiy.id,
        };
      }) ?? [],
    [roleAbilityQuery.data],
  );

  useEffect(() => {
    setSelectedAbilities(roleAbility);
  }, [roleAbilityQuery.data?.data, abilityQuery.data?.data, roleId, roleAbility]);

  if (roleAbilityQuery.isPending || abilityQuery.isPending) {
    return <Spin fullscreen={ true } />;
  }

  const abilityGroupByResource: AbilityGroupByResource[] = abilities
    .map((ablitiy) => {
      const [resource, action] = ablitiy.action.split(":");
      return {
        resource,
        action,
        id: ablitiy.id,
      };
    })
    .reduce((acc, curr) => {
      const index = acc.findIndex((item) => item.resource === curr.resource);
      const ability = {
        action: curr.action,
        id: curr.id,
      };
      if (index === -1) {
        acc.push({
          resource: curr.resource,
          actions: [ability],
        });
      } else {
        acc[index].actions.push(ability);
      }
      return acc;
    }, [] as AbilityGroupByResource[]);

  function isChecked(id: number) {
    return roleAbility.some((roleAbility) => roleAbility.id === id);
  }
  function handleChange(id: number, checked: boolean) {
    if (checked) {
      setSelectedAbilities((prev) => [...prev, abilities.find((ability) => ability.id === id) as Ability]);
    } else {
      setSelectedAbilities((prev) => prev.filter((ability) => ability.id !== id));
    }
  }
  async function handleSubmit() {
    const res = await request({
      method: "POST",
      url: `/abilities/role/` + roleId,
      data: selectedAbilities,
    });
    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("Update success");
    navigate("/roles");
  }

  const columns: TableProps<AbilityGroupByResource>["columns"] = [
    {
      key: "resource",
      title: "Resource",
      dataIndex: "resource",
      render: (resource) => <span className="capitalize font-semibold">{ resource }</span>,
    },
    {
      key: "actions",
      title: "Action",
      dataIndex: "actions",
      render: (actions: Ability[]) => (
        <div>
          { actions.map((action) => (
            <div key={ action.id } className="capitalize font-semibold">
              <Flex justify="space-between" align="center">
                <Form.Item valuePropName="checked" noStyle>
                  <Checkbox onChange={ (e) => handleChange(action.id, e.target.checked) } defaultChecked={ isChecked(action.id) }>
                    { action.action }
                  </Checkbox>
                </Form.Item>
              </Flex>
            </div>
          )) }
        </div>
      ),
    },
  ];

  return (
    <>
      <Table dataSource={ abilityGroupByResource } columns={ columns } rowKey="id" />
      <div className="mt-4">
        <SubmitButtonGroup onCancel={ () => navigate("/roles") } onSubmit={ handleSubmit } />
      </div>
    </>
  );
}
