import { useSuspenseQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Brand } from "../../types";
import { Button, Space, Table, Image, Spin } from "antd";
import { config } from "../../util/config";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
export default function BrandPage() {
  const navigate = useNavigate();
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["brand"],
    queryFn: async () => {
      const res = await request<Brand[]>({
        url: "/brands",
      });
      if (res instanceof Error) {
        throw new Error("Failed to fetch brands");
      }
      return res;
    },
  });

  const handleDelete = (id: number) => {
    console.log(id);
  };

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
            key: "code",
            title: "Code",
            dataIndex: "code",
          },
          {
            key: "description",
            title: "Description",
            dataIndex: "description",
          },
          {
            key: "fromCountry",
            title: "From Country",
            dataIndex: "fromCountry",
            align: "center",
          },
          {
            key: "image",
            title: "image",
            dataIndex: "image",
            align: "center",
            render: (image: string | null) => {
              const src = image == null ? "/assets/images/no-image.jpg" : config.imagePath + image;
              return <Image src={src} width={80} alt="" />;
            },
          },
          {
            key: "status",
            title: "Status",
            dataIndex: "status",
            align: "center",
          },

          {
            key: "action",
            title: "Action",
            align: "center",
            dataIndex: "id",
            render: (id: number) => (
              <Space>
                <Button variant="outlined" onClick={() => navigate("/brands/edit/" + id)}>
                  <EditOutlined />
                </Button>
                <Button danger variant="outlined" onClick={() => handleDelete(id)}>
                  <DeleteOutlined />
                </Button>
              </Space>
            ),
          },
        ]}
      />
    </div>
  );
}
