import { useSuspenseQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Role } from "../../types";
import { Button, Space, Table } from "antd";
import { CiEdit } from "react-icons/ci";
import { MdOutlineDelete } from "react-icons/md";
import MainPage from "../../layouts/MainPage";

export default function RoleIndex() {
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["role"],
    queryFn: async () => {
      const res = await request<Role[]>({
        url: "/roles",
      });
      if (res instanceof Error) {
        throw new Error("Failed to fetch brands");
      }

      return res;
    },
  });

  const handleEdit = (id: number) => {
    console.log(id);
  };
  const handleDelete = (id: number) => {
    console.log(id);
  };

  return (
    <MainPage loading={isPending}>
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
              key: "description",
              title: "Description",
              dataIndex: "description",
            },
            {
              key: "status",
              title: "Status",
              dataIndex: "status",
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
                    onClick={() => handleEdit(id)}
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
          ]}
        />
      </div>
    </MainPage>
  );
}
