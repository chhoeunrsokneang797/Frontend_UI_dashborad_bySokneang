import { useQuery } from "@tanstack/react-query";
import type { Category } from "../../types";
import {
  Table,
  TableProps,
  Image,
  Space,
  Button,
  Input,
  InputRef,
} from "antd";
import { useNavigate } from "react-router";
import { getAllCategory } from "../../requests/category";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import { ColumnFilterItem } from "antd/es/table/interface";
import { useEffect, useMemo, useRef, useState } from "react";
import DeleteButton from "../../components/DeleteButton";
import EditButton from "../../components/EditButton";
// import { LockOutlined, StarOutlined } from "@ant-design/icons";
import Loading from "../../components/Loading";

export default function CategoryPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const inputRef = useRef<InputRef>(null);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const { data, isPending, refetch } = useQuery({
    queryKey: ["categories"],
    queryFn: () => getAllCategory({ withBrands: true, withFeatures: true }),
  });
  const abilities = profile?.abilities || [];
  const mainCategories = useMemo(
    () => data?.data?.map((c) => ({ ...c, subCategories: [] })) ?? [],
    [data?.data]
  );
  const subCategories = useMemo(
    () => data?.data?.flatMap((c) => c.subCategories ?? []) ?? [],
    [data?.data]
  );
  const subCategoriesLv2 = useMemo(
    () =>
      data?.data?.flatMap((c) =>
        c.subCategories?.flatMap((sc) => sc.subCategories ?? []) ?? []
      ) ?? [],
    [data?.data]
  );
  const allCategories = useMemo(
    () => {
      const categories: Category[] = []
      mainCategories.forEach((c) => {
        categories.push(c);
        subCategories.forEach((sc) => {
          if (sc.parentId == c.id) {
            categories.push(sc);
            subCategoriesLv2.forEach((ssc) => {
              if (ssc.parentId == sc.id) {
                categories.push(ssc);
              }
            })
          }
        })
      });
      return categories;
    },
    [mainCategories, subCategories, subCategoriesLv2]
  );
  useEffect(() => {
    setFilteredCategories(allCategories);
  }, [allCategories]);
  if (isPending) {
    return <Loading />;
  }

  const nameFilters: ColumnFilterItem[] =
    mainCategories.map((c) => ({
      value: c.id,
      text: c.name,
      children: subCategories
        .filter((sc) => sc.parentId == c.id)
        .map((sc) => ({
          text: sc.name,
          value: sc.id,
          children: subCategoriesLv2
            .filter((ssc) => ssc.parentId == sc.id)
            .map((ssc) => ({
              text: ssc.name,
              value: ssc.id,
            })),
        })),
    })) || [];
  // function isSubCategoryLv2(id: number) {
  //   return subCategoriesLv2.some((c) => c.id == id);
  // }

  const columns: TableProps<Category>["columns"] = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      filters: nameFilters,
      filterSearch: true,
      filterMode: "tree",
      onFilter: (value, record) => record.id == value,
    },
    {
      title: "Parent Category",
      dataIndex: "parentCategory",
      key: "parentCategory",
      render: (category) => category?.name ?? "",
    },
    // {
    //   title: "Relate Brand",
    //   dataIndex: "brands",
    //   key: "brands",
    //   render: (brands: Brand[]) => brands?.map((b) => b.name).join(", ") ?? "",
    // },
    // {
    //   title: "Relate Feature",
    //   dataIndex: "features",
    //   key: "features",
    //   render: (features: Feature[]) =>
    //     features?.map((f) => f.name).join(", ") ?? "",
    // },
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
        <Image src={ image ?? defaultImage } width={ 80 } alt="" />
      ),
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          { abilities.includes("category:update") && (
            <EditButton onClick={ () => navigate(`/categories/${id}/edit`) } />
          ) }
          {/* { abilities.includes("category:set-brands") &&
            isSubCategoryLv2(id) && (
              <Button
                title="Set Brands"
                variant="outlined"
                color="green"
                onClick={ () => navigate(`/categories/${id}/set-brands`) }
              >
                <LockOutlined />
              </Button>
            ) }
          { abilities.includes("category:set-features") &&
            isSubCategoryLv2(id) && (
              <Button
                title="Set Features"
                variant="outlined"
                color="blue"
                onClick={ () => navigate(`/categories/${id}/set-features`) }
              >
                <StarOutlined />
              </Button>
            ) } */}
          { abilities.includes("category:delete") && (
            <DeleteButton
              url={ `/categories/${id}` }
              onDelete={ () => refetch() }
            />
          ) }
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
    setFilteredCategories(
      allCategories.filter((c) =>
        c.name.toLowerCase().includes(searchValue.toLowerCase())
      )
    );
  }

  return (
    <div>
      <div className="flex justify-center gap-3 max-w-xl mx-auto my-3">
        <Input
          ref={ inputRef }
          placeholder="Search..."
          className="w-full flex-1"
        />
        <Button onClick={ handleSearch } type="primary">
          Search
        </Button>
      </div>
      <Table columns={ columns } dataSource={ filteredCategories } rowKey="id" />
    </div>
  );
}
