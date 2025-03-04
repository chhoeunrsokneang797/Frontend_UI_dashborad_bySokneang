import { useQuery } from "@tanstack/react-query";
import { Category } from "../../types";
import { Table, TableProps, Image, Space, Button, Spin } from "antd";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllCategory } from "../../requests/category";
import { defaultImage } from "../../constants";

type CategoryWithParent = Category & {
  parentName?: string;
};
export default function CategoryPage() {
  const navigate = useNavigate();
  const { data, isPending } = useQuery({
    queryKey: ["categories"],
    queryFn: getAllCategory,
  });
  const mainCategories = data?.data?.map((c) => ({ ...c, parentName: undefined, subCategories: [] })) ?? [];
  const subCategories =
    data?.data?.flatMap((c) =>
      c.subCategories.map((subCategory) => ({
        ...subCategory,
        parentName: c.name, // Assuming 'name' is the attribute for the category name
      })),
    ) ?? [];

  const subCategoriesLv2 =
    data?.data?.flatMap((c) =>
      c.subCategories.flatMap((sc) =>
        sc.subCategories.map((subCategoryLv2) => ({
          ...subCategoryLv2,
          parentName: sc.name, // Assuming 'name' is the attribute for the subcategory name
        })),
      ),
    ) ?? [];
  const allCategories: CategoryWithParent[] = [...mainCategories, ...subCategories, ...subCategoriesLv2];

  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  const handleDelete = (id: number) => {
    console.log(id);
  };

  const columns: TableProps<CategoryWithParent>["columns"] = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Parent Category",
      dataIndex: "parentName",
      key: "parentName",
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
      render: (image: string | null) => <Image src={image ?? defaultImage} width={80} alt="" />,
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

  return <Table columns={columns} dataSource={allCategories} />;
}
