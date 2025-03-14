import { useQueries } from "@tanstack/react-query";
import { Brand, Category, Option, Product } from "../../types";
import { Space, Table, Image, Spin, TableProps, Input, Form, Button, Select, TablePaginationConfig } from "antd";
import { getAllProduct } from "../../requests/product";
import { useNavigate } from "react-router";
import { defaultImage, defaultPageSize } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import DeleteButton from "../../components/DeleteButton";
import EditButton from "../../components/EditButton";
import { useEffect, useState } from "react";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { getDefaultQueryParams } from "../../util";

type SearchData = {
  name?: string;
  categoryIds: number[];
  brandIds: number[];
};

type Params = SearchData & {
  withCategory: boolean;
  withBrand: boolean;
  page: number;
  pageSize: number;
};

export default function ProductPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const [params, setParams] = useState<Params>({
    name: "",
    categoryIds: [],
    brandIds: [],
    withCategory: true,
    withBrand: true,
    page: 1,
    pageSize: defaultPageSize,
  });

  const [productQuery, categoryQuery, brandQuery] = useQueries({
    queries: [
      {
        queryKey: ["product", params],
        queryFn: () => getAllProduct(params),
      },
      {
        queryKey: ["category"],
        queryFn: () => getAllCategory(),
      },
      {
        queryKey: ["brand"],
        queryFn: () => getAllBrand(),
      },
    ],
  });

  const abilities = profile?.abilities || [];
  const categoryOptions: Option[] =
    categoryQuery.data?.data?.map((c) => ({
      label: c.name,
      value: c.id,
    })) ?? [];
  const brandOptions: Option[] =
    brandQuery.data?.data?.map((b) => ({
      label: b.name,
      value: b.id,
    })) ?? [];

  useEffect(() => {
    if (productQuery.data?.links && productQuery.data.meta) {
      const allParams = getDefaultQueryParams<SearchData>(productQuery.data.links.first);
      setParams((prev) => ({
        ...prev,
        page: productQuery.data.meta?.current_page ?? 1,
        pageSize: productQuery.data.meta?.per_page ?? defaultPageSize,
        name: allParams.name ?? "",
        categoryIds: allParams.categoryIds?.map((c) => Number(c)) ?? [],
        brandIds: allParams.brandIds?.map((b) => Number(b)) ?? [],
      }));
    }
  }, [productQuery.data]);

  if (productQuery.isPending || categoryQuery.isPending || brandQuery.isPending) {
    return <Spin fullscreen={true} />;
  }

  const columns: TableProps<Product>["columns"] = [
    {
      key: "name",
      title: "Product Name",
      dataIndex: "name",
    },
    {
      key: "brand",
      title: "Brand",
      dataIndex: "brand",
      render: (brand: Brand) => brand?.name,
    },
    {
      key: "category",
      title: "Category",
      dataIndex: "category",
      render: (category: Category) => category?.name,
    },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "purchasePrice",
      title: "Purchase Price",
      dataIndex: "purchasePrice",
    },
    {
      key: "salePrice",
      title: "Sale Price",
      dataIndex: "salePrice",
    },
    {
      key: "image",
      title: "Image",
      dataIndex: "image",
      render: (image: string | null) => <Image src={image ?? defaultImage} width={80} alt="" />,
    },
    {
      key: "statusText",
      title: "Status",
      dataIndex: "statusText",
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
      align: "center",
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          {abilities.includes("product:update") && <EditButton onClick={() => navigate(`/products/edit/${id}`)} />}
          {abilities.includes("product:delete") && <DeleteButton url={`/products/${id}`} onDelete={() => productQuery.refetch()} />}
        </Space>
      ),
    },
  ];

  function onFinish(values: SearchData) {
    setParams({ ...params, ...values, page: 1 }); // Reset to first page on search
    productQuery.refetch();
  }

  function handleTableChange(pagination: TablePaginationConfig) {
    const { current, pageSize } = pagination;
    if (current !== undefined && pageSize !== undefined) {
      setParams((prev) => ({
        ...prev,
        page: current,
        pageSize: pageSize,
      }));
      productQuery.refetch();
    }
  }

  return (
    <div className="main-page-header">
      <Form
        initialValues={{
          name: params.name,
          categoryId: params.categoryIds,
          brandIds: params.brandIds,
        }}
        onFinish={onFinish}
        name="Search Product"
        title="Search Product"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
      >
        <div className="my-3">
          <div className="grid gap-3 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Form.Item<SearchData> label="Name" name="name">
              <Input placeholder="Product Name..." />
            </Form.Item>
            <Form.Item<SearchData> label="Category" name="categoryIds">
              <Select mode="multiple" options={categoryOptions} placeholder="Select Category..." />
            </Form.Item>
            <Form.Item<SearchData> label="Brand" name="brandIds">
              <Select mode="multiple" options={brandOptions} placeholder="Select Brand..." />
            </Form.Item>
          </div>
          <div className="ml-3">
            <Button htmlType="submit" type="primary">
              Search
            </Button>
          </div>
        </div>
      </Form>
      <Table
        dataSource={productQuery.data?.data}
        rowKey="id"
        columns={columns}
        pagination={{
          current: params.page,
          pageSize: params.pageSize,
          total: productQuery.data?.meta?.total,
        }}
        onChange={handleTableChange}
      />
    </div>
  );
}
