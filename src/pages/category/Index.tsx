import { useQuery } from "@tanstack/react-query";
import { Category } from "../../types";
import { Table, TableProps, Image, Space, Button, Spin } from "antd";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllCategory } from "../../requests/category";
import { defaultImage } from "../../constants";

export default function CategoryPage() {
  const navigate = useNavigate();
  const { data, isPending } = useQuery({
    queryKey: ["categories"],
    queryFn: getAllCategory,
  });
  const mainCategories =
    data?.data?.map((c) => ({ ...c, subCategories: [] })) ?? [];
  const subCategories = data?.data?.flatMap((c) => c.subCategories) ?? [];
  const subCategoriesLv2 =
    data?.data?.flatMap((c) =>
      c.subCategories.flatMap((sc) => sc.subCategories)
    ) ?? [];
  const allCategories: Category[] = [
    ...mainCategories,
    ...subCategories,
    ...subCategoriesLv2,
  ];

  if (isPending) {
    return <Spin fullscreen={true} />;
  }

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
      title: "Parent Category",
      dataIndex: "parentCategory",
      key: "parentCategory",
      render: (category) => category?.name ?? "",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      key: "image",
      title: "Image",
      dataIndex: "image",
      align: "center",
      render: (image: string | null) => (
        <Image src={image ?? defaultImage} width={80} alt="" />
      ),
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          <Button
            variant="outlined"
            onClick={() => navigate("/categories/edit/" + id)}
          >
            <EditOutlined />
          </Button>
          <Button danger variant="outlined" onClick={() => handleDelete(id)}>
            <DeleteOutlined />
          </Button>
        </Space>
      ),
    },
  ];

  return <Table columns={columns} dataSource={allCategories} />;
}
