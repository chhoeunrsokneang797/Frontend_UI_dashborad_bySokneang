import { useSuspenseQuery } from "@tanstack/react-query";
import { Category } from "../../types";
import { Table, TableProps, Image, Space, Button, Spin } from "antd";
import { config } from "../../util/config";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllCategory } from "../../requests/category";

export default function CategoryPage() {
  const navigate = useNavigate();
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["categories"],
    queryFn: getAllCategory,
  });
  const categories = data.data ?? [];

  const handleDelete = (id: number) => {
    console.log(id);
  };

  const columns: TableProps<Category>["columns"] = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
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
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          <Button variant="outlined" onClick={() => navigate("/categories/edit/" + id)}>
            <EditOutlined />
          </Button>
          <Button danger variant="outlined" onClick={() => handleDelete(id)}>
            <DeleteOutlined />
          </Button>
        </Space>
      ),
    },
  ];
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  return <Table columns={columns} dataSource={categories} />;
}
