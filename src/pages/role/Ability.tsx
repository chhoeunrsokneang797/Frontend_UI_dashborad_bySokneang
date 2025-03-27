import { useQueries } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { Checkbox, Flex, Form, message, Table, TableProps } from "antd";
import { getAllAbilities } from "../../requests/ablity";
import type { Ability, FormError } from "../../types";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useEffect, useState } from "react";
import { request } from "../../util/request";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
type AbilityGroupByResource = {
  resource: string;
  actions: Ability[];
};

export default function RoleAbilityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const roleId = Number(id);
  const [selectedAbilities, setSelectedAbilities] = useState<number[]>([]);
  const [roleAbilityQuery, abilityQuery] = useQueries({
    queries: [
      {
        queryKey: ["abilities", roleId],
        queryFn: () => getAllAbilities({ roleId }),
      },
      {
        queryKey: ["abilities"],
        queryFn: getAllAbilities,
      },
    ],
  });


  useEffect(() => {
    if (roleAbilityQuery.data?.data) {
      const abilityIds = roleAbilityQuery.data.data.map((ability) => ability.id);
      setSelectedAbilities(abilityIds);
    }
  }, [roleAbilityQuery.data]);

  if (roleAbilityQuery.isPending || abilityQuery.isPending) {
    return <Loading />;
  }

  const abilityGroupByResource: AbilityGroupByResource[] = abilityQuery.data?.data
    ?.map((ablitiy) => {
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
    }, [] as AbilityGroupByResource[]) ?? [];


  function handleChange(id: number, checked: boolean) {
    if (checked) {
      setSelectedAbilities([...selectedAbilities, id]);
    } else {
      setSelectedAbilities(selectedAbilities.filter((abilityId) => abilityId !== id));
    }
  }

  function isChecked(id: number) {
    return selectedAbilities.includes(id);
  }

  async function handleSubmit() {
    const res = await request({
      method: "POST",
      url: `/abilities/role/` + roleId,
      data: {
        abilityIds: selectedAbilities,
      },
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
      <Table dataSource={ abilityGroupByResource } columns={ columns } rowKey="resource" />
      <div className="mt-4">
        <SubmitButtonGroup onCancel={ () => navigate("/roles") } onSubmit={ handleSubmit } />
      </div>
    </>
  );
}
