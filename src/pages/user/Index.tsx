import { useQuery } from "@tanstack/react-query";
import type { Role, User } from "../../types";
import { Button, Image, Input, Space, Table, TableProps } from "antd";
import { getAllUser } from "../../requests/user";
import { useNavigate } from "react-router";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import EditButton from "../../components/EditButton";
import DeleteButton from "../../components/DeleteButton";
import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import { getEnumLabel } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";

export default function UserPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["user"],
    queryFn: getAllUser,
  });

  const abilities = profile?.abilities || [];
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);

  useEffect(() => {
    setFilteredUsers(data?.data || []);
  }, [data]);

  const onSearch = (value: string) => {
    const searchTerm = value.toLowerCase();
    const filteredData =
      data?.data?.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm) ||
          user.email.toLowerCase().includes(searchTerm) ||
          user.phone?.toLowerCase().includes(searchTerm) ||
          user.address?.toLowerCase().includes(searchTerm),
      ) || [];
    setFilteredUsers(filteredData);
  };

  if (isPending) {
    return <Loading />;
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
      key: "status",
      title: "Status",
      dataIndex: "status",
      align: "center",
      render: (status: number) => getEnumLabel(ActiveStatus, status),
    },
    {
      key: "image",
      title: "Image",
      dataIndex: "image",
      render: (image: string | null) => <Image src={ image ?? defaultImage } width={ 80 } alt="" />,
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
      render: (id: number) => (
        <Space>
          { abilities.includes("user:update") && <EditButton onClick={ () => navigate(`/users/${id}/edit`) } /> }
          { abilities.includes("user:delete") && <DeleteButton url={ `/users/${id}` } onDelete={ refetch } /> }
        </Space>
      ),
      align: "center",
    },
  ];

  return (
    <div className="main-page-header">
      <Input.Search
        style={ {
          width: 300,
          height: 40,
          marginTop: 10,
          marginLeft: 550,
          marginBottom: "-20px",
        } }
        placeholder="Search users"
        onSearch={ onSearch }
      />
      { abilities.includes("user:create") && (
        <div className="m-3 text-end">
          <Button onClick={ () => navigate("/users/create") }>Create</Button>
        </div>
      ) }
      <Table dataSource={ filteredUsers } columns={ columns } rowKey="id" />
    </div>
  );
}
