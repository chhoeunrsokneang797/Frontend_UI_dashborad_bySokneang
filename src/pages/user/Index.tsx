import { useSuspenseQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Role, User } from "../../types";
import { Image, Spin, Table } from "antd";
import { config } from "../../util/config";

type ApiData = User & {
  role: Role;
};
export default function UserPage() {
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const res = await request<ApiData[]>({
        url: "/users",
      });
      if (res instanceof Error) {
        throw new Error("Failed to fetch brands");
      }

      return res;
    },
  });

  // const handleEdit = (id: number) => {
  //   console.log(id);
  // };
  // const handleDelete = (id: number) => {
  //   console.log(id);
  // };
  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  return (
    <div className="main-page-header">
      <Table
        dataSource={data}
        className=""
        columns={[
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
          },

          {
            key: "image",
            title: "image",
            dataIndex: "image",
            render: (image: string | null) => {
              const src = image == null ? "/assets/images/no-image.jpg" : config.imagePath + image;
              return <Image src={src} width={80} alt="" />;
            },
          },
          {
            key: "role",
            title: "Role",
            dataIndex: "role",
            render: (role: Role) => role.name,
          },
        ]}
      />
    </div>
  );
}
