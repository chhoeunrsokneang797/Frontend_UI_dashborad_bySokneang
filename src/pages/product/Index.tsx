import { useQueries } from "@tanstack/react-query";
import type { Brand, Category, Option, Product } from "../../types";
import {
  Space,
  Table,
  Image,
  TableProps,
  Input,
  Form,
  Button,
  Select,
  TablePaginationConfig,
  Modal,
  Checkbox,
} from "antd";

import { getAllProduct } from "../../requests/product";
import { useNavigate } from "react-router";
import { defaultPageSize } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import DeleteButton from "../../components/DeleteButton";
import EditButton from "../../components/EditButton";
import { useEffect, useState } from "react";
import { getAllCategory } from "../../requests/category";
import {
  getDefaultQueryParams,
  getOptionFromEnum,
  truncateText,
} from "../../util";
import { ProductType } from "../../enums/productType";
import Loading from "../../components/Loading";
import { IoListOutline } from "react-icons/io5";
import ProductSpecification from "./ProductSpecification";
import { ActiveStatus } from "../../enums/activeStatus";

type SearchData = {
  search?: string;
  mainCategoryId?: number;
  type?: number;
  status?: number;
  emptyCode?: boolean;
};

type Params = SearchData & {
  withCategory: boolean;
  withBrand: boolean;
  page: number;
  orderBy: {
    column: string;
    type: "asc" | "desc"
  }[]
};

export default function ProductPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const [listImages, setListImages] = useState<string[]>();
  const [selectedProduct, setSelectedProduct] = useState<Product>();
  const [params, setParams] = useState<Params>({
    search: undefined,
    mainCategoryId: undefined,
    type: undefined,
    withCategory: true,
    withBrand: true,
    page: 1,
    status: undefined,
    orderBy: [
      {
        column: "updatedAt",
        type: "desc",
      },
      {
        column: "createdAt",
        type: "desc",
      }
    ]
  });

  const [productQuery, categoryQuery] = useQueries({
    queries: [
      {
        queryKey: ["product", params],
        queryFn: () => getAllProduct(params),
      },
      {
        queryKey: ["category"],
        queryFn: () => getAllCategory(),
      },
    ],
  });

  const abilities = profile?.abilities || [];
  const categoryOptions: Option[] =
    categoryQuery.data?.data?.map((c) => ({
      label: c.name,
      value: c.id,
    })) ?? [];

  useEffect(() => {
    if (productQuery.data?.links && productQuery.data.meta) {
      const allParams = getDefaultQueryParams<SearchData>(
        productQuery.data.links.first
      );
      setParams((prev) => ({
        ...prev,
        page: productQuery.data.meta?.current_page ?? 1,
        search: allParams.search ?? undefined,
        mainCategoryId: allParams.mainCategoryId
          ? Number(allParams.mainCategoryId)
          : undefined,
        type: allParams.type ? Number(allParams.type) : undefined,
        status: allParams.status ? Number(allParams.status) : undefined,
        emptyCode: !!allParams.emptyCode
      }));
    }
  }, [productQuery.data]);

  if (productQuery.isPending || categoryQuery.isPending) {
    return <Loading />;
  }

  const columns: TableProps<Product>["columns"] = [
    {
      key: "name",
      title: "Product Name",
      dataIndex: "name",
      render: (name: string) => truncateText(name, 30),
    },
    {
      key: "code",
      title: "Product Code",
      dataIndex: "code",
      render: (code: string) => code,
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
      key: "salePrice",
      title: "Sale Price",
      dataIndex: "salePrice",
    },
    {
      key: "discount",
      title: "Discount ",
      dataIndex: "discount",
      render: (discount: number) => `${discount}%`,
    },
    {
      key: "deliveryFee",
      title: "Delivery Fee",
      dataIndex: "deliveryFee",
    },
    {
      key: "images",
      title: "Images",
      dataIndex: "images",
      render: (images: string[]) =>
        images.length === 0 ? (
          <div>No Image</div>
        ) : (
          <Button type="link" onClick={ () => setListImages(images) }>
            { images.length } Images{ " " }
          </Button>
        ),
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
          <Button
            onClick={ () => {
              const product = productQuery.data?.data?.find((p) => p.id === id);
              setSelectedProduct(product);
            } }
            variant="outlined"
            title="specification"
            color="green"
          >
            <IoListOutline />
          </Button>
          { abilities.includes("product:update") && (
            <EditButton onClick={ () => navigate(`/products/${id}/edit`) } />
          ) }
          { abilities.includes("product:delete") && (
            <DeleteButton
              url={ `/products/${id}` }
              onDelete={ () => productQuery.refetch() }
            />
          ) }
        </Space>
      ),
    },
  ];

  function onFinish(values: SearchData) {
    setParams({ ...params, ...values, page: 1 }); // Reset to first page on search
    productQuery.refetch();
  }

  function handleTableChange(pagination: TablePaginationConfig) {
    const { current } = pagination;
    if (current !== undefined && current !== params.page) {
      setParams((prev) => ({
        ...prev,
        page: current,
      }));
      productQuery.refetch();
    }
  }

  return (
    <div className="main-page-header">
      <Modal
        title="Product Images"
        width="80%"
        open={ listImages !== undefined && listImages.length > 0 }
        onClose={ () => setListImages(undefined) }
        onCancel={ () => setListImages(undefined) }
        onOk={ () => setListImages(undefined) }
      >
        <Image.PreviewGroup>
          { listImages?.map((image) => (
            <Image
              key={ image }
              src={ image }
              width={ 150 }
              className="aspect-square object-fill"
              alt="Product image"
            />
          )) }
        </Image.PreviewGroup>
      </Modal>
      <Form
        initialValues={ {
          search: params.search,
          mainCategoryId: params.mainCategoryId,
          type: params.type,
          status: params.status,
          emptyCode: !!params.emptyCode
        } }
        onFinish={ onFinish }
        name="Search Product"
        title="Search Product"
        layout="vertical"
      >
        <div className="my-3">
          <div className="grid gap-3 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Form.Item<SearchData> label="Search" name="search">
              <Input placeholder="Search..." />
            </Form.Item>
            <Form.Item<SearchData> label="Main Category" name="mainCategoryId">
              <Select
                showSearch
                allowClear
                optionFilterProp="label"
                options={ categoryOptions }
                placeholder="Select Category..."
              />
            </Form.Item>
            <Form.Item<SearchData> label="Product Type" name="type">
              <Select
                allowClear
                options={ getOptionFromEnum(ProductType) }
                placeholder="Select Product Type..."
              />
            </Form.Item>
            <Form.Item<SearchData> label="Status" name="status">
              <Select
                allowClear
                options={ getOptionFromEnum(ActiveStatus) }
                placeholder="Select Status..."
              />
            </Form.Item>
            <Form.Item<SearchData> valuePropName="checked" label="Product Code" name="emptyCode">
              <Checkbox>Empty Code</Checkbox>
            </Form.Item>
          </div>
          <div className="ml-3">
            <Button htmlType="submit" type="primary">
              Search
            </Button>
          </div>
        </div>
      </Form >
      <Table
        dataSource={ productQuery.data?.data }
        rowKey="id"
        columns={ columns }
        pagination={ {
          current: params.page,
          pageSize: defaultPageSize,
          total: productQuery.data?.meta?.total,
        } }
        onChange={ handleTableChange }
      />
      {
        selectedProduct && (
          <ProductSpecification
            product={ selectedProduct }
            onClose={ () => setSelectedProduct(undefined) }
          />
        )
      }
    </div >
  );
}
