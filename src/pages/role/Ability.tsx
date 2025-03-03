import { useQueries } from "@tanstack/react-query";
import { useParams } from "react-router";
import { Spin } from "antd";
import { getAbilityByRoleId, getAllAbilities } from "../../requests/ablity";

export default function RoleAbilityPage() {
  const { id } = useParams();
  const roleId = Number(id);
  const [roleAbilityQuery, abilityQuery] = useQueries({
    queries: [
      {
        queryKey: ["roles", roleId],
        queryFn: () => getAbilityByRoleId(roleId),
      },
      {
        queryKey: ["roles"],
        queryFn: getAllAbilities,
      },
    ],
  });
  if (roleAbilityQuery.isPending || abilityQuery.isPending) {
    return <Spin fullscreen={true} />;
  }

  let abilities = abilityQuery.data?.data ?? [];
  let roleAbility = roleAbilityQuery.data?.data ?? [];

  abilities = abilities.map((ablitiy) => {
    const [resource, action] = ablitiy.action.split(":");
    return {
      resource,
      action,
      id: ablitiy.id,
    };
  });
  roleAbility = roleAbility.map((ablitiy) => {
    const [resource, action] = ablitiy.action.split(":");
    return {
      resource,
      action,
      id: ablitiy.id,
    };
  });

  console.log({ abilities, roleAbility });

  return (
    <div>
      <h1>Role Ability Page</h1>
    </div>
  );
}
