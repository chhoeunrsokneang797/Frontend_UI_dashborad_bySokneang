import { useQuery } from "@tanstack/react-query";
import { Category } from "../../types";
import { Table, TableProps, Image, Space, Button, Spin, Input, InputRef } from "antd";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllCategory } from "../../requests/category";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import { confirmDelete } from "../../util";
import { ColumnFilterItem } from "antd/es/table/interface";
import { useEffect, useMemo, useRef, useState } from "react";

export default function CategoryPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const inputRef = useRef<InputRef>(null);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const { data, isPending, refetch } = useQuery({
    queryKey: ["categories"],
    queryFn: getAllCategory,
  });
  const abilities = profile?.abilities || [];
  const mainCategories = useMemo(() => data?.data?.map((c) => ({ ...c, subCategories: [] })) ?? [], [data?.data]);
  const subCategories = useMemo(() => data?.data?.flatMap((c) => c.subCategories) ?? [], [data?.data]);
  const subCategoriesLv2 = useMemo(() => data?.data?.flatMap((c) => c.subCategories.flatMap((sc) => sc.subCategories)) ?? [], [data?.data]);
  const allCategories = useMemo(
    () => [...mainCategories, ...subCategories, ...subCategoriesLv2],
    [mainCategories, subCategories, subCategoriesLv2],
  );
  useEffect(() => {
    setFilteredCategories(allCategories);
  }, [allCategories]);
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const nameFilters: ColumnFilterItem[] =
    mainCategories.map((c) => ({
      value: c.name,
      text: c.name,
      children: subCategories
        .filter((sc) => sc.parentId == c.id)
        .map((sc) => ({
          text: sc.name,
          value: sc.name,
          children: subCategoriesLv2
            .filter((ssc) => ssc.parentId == sc.id)
            .map((ssc) => ({
              text: ssc.name,
              value: ssc.name,
            })),
        })),
    })) || [];

  const columns: TableProps<Category>["columns"] = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      filters: nameFilters,
      filterSearch: true,
      filterMode: "tree",
      onFilter: (value, record) => record.name == value,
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
      render: (image: string | null) => <Image src={image ?? defaultImage} width={80} alt="" />,
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          {abilities.includes("category:update") && (
            <Button variant="outlined" onClick={() => navigate("/categories/edit/" + id)}>
              <EditOutlined />
            </Button>
          )}
          {abilities.includes("category:delete") && (
            <Button danger variant="outlined" onClick={() => confirmDelete({ url: `/categories/${id}`, onClose: refetch })}>
              <DeleteOutlined />
            </Button>
          )}
        </Space>
      ),
    },
  ];
  function handleSearch() {
    const searchValue = inputRef.current?.input?.value;
    if (!searchValue) {
      setFilteredCategories(allCategories);
      return;
    }
    setFilteredCategories(allCategories.filter((c) => c.name.toLowerCase().includes(searchValue.toLowerCase())));
  }

  return (
    <div>
      <div className="flex justify-center gap-3 max-w-xl mx-auto my-3">
        <Input ref={inputRef} placeholder="Search..." className="w-full flex-1" />
        <Button onClick={handleSearch} type="primary">
          Search
        </Button>
      </div>
      <Table columns={columns} dataSource={filteredCategories} />
    </div>
  );
}
