import { useQuery } from "@tanstack/react-query";
import { Category } from "../../types";
import { Table, TableProps, Image, Space, Button, Spin } from "antd";
import { config } from "../../util/config";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllCategory } from "../../requests/category";
import { defaultImage } from "../../constants";
import { useEffect, useState } from "react";

type CategoryWithParent = Category & {
  parentName?: string;
};
export default function CategoryPage() {
  const navigate = useNavigate();
  const [categoriesData, setCategoriesData] = useState<CategoryWithParent[]>([]);
  const { data, isPending } = useQuery({
    queryKey: ["categories"],
    queryFn: getAllCategory,
  });

  useEffect(() => {
    if (data) {
      const arr: CategoryWithParent[] = [];
      data.data?.forEach((c) => {
        arr.push(c);
        c.subCategories.forEach((sc) => {
          arr.push({ ...sc, parentName: c.name });
          sc.subCategories.forEach((ssc) => {
            arr.push({ ...ssc, parentName: c.name + "/" + sc.name });
          });
        });
      });
      setCategoriesData(arr);
    }
  }, [data]);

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
      render: (image: string | null) => {
        const src = image == null ? defaultImage : config.imagePath + image;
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

  return <Table columns={columns} dataSource={categoriesData} />;
}
