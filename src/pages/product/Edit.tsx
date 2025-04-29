import {
  Form,
  Input,
  Select,
  Upload,
  FormProps,
  message,
  InputNumber,
} from "antd";
import type { FormError, Option, Product } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState, useMemo } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { Navigate, useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getProductById } from "../../requests/product";
import { getOptionFromEnum } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import { ProductType } from "../../enums/productType";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";

type UploadData = Omit<Product, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = Number(id);
  const [form] = Form.useForm<UploadData>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState<Option[]>([]);
  const [productQuery, brandQuery, categoryQuery] = useQueries({
    queries: [
      {
        queryKey: ["products", productId],
        queryFn: () => getProductById(productId),
      },
      {
        queryKey: ["brands"],
        queryFn: getAllBrand,
      },
      {
        queryKey: ["categoires"],
        queryFn: getAllCategory,
      },
    ],
  });
  const product = productQuery.data?.data;
  const brands = brandQuery.data?.data ?? [];
  const categories = useMemo(
    () => categoryQuery.data?.data ?? [],
    [categoryQuery.data]
  );
  const brandOptions = brands
    .filter((b) => b.status == ActiveStatus.Active)
    .map((brand) => ({
      label: brand.name,
      value: brand.id,
    }));
  const mainCatgoryOptions = categories
    .filter((c) => c.status == ActiveStatus.Active)
    .map((c) => ({ label: c.name, value: c.id }));
  const subCategories = useMemo(
    () => categories.flatMap((c) => c.subCategories ?? []) ?? [],
    [categories]
  );
  const subCategoriesLv2 = useMemo(
    () =>
      categories.flatMap(
        (c) => c.subCategories?.flatMap((sc) => sc.subCategories ?? []) ?? []
      ) ?? [],
    [categories]
  );

  useEffect(() => {
    if (!product || categoryQuery.data?.data == undefined) return;
    setSubCategoryOptions(
      subCategories
        .filter((c) => c.parentId == product.mainCategoryId)
        .map((c) => ({ label: c.name, value: c.id }))
    );
    setCategoryOptions(
      subCategoriesLv2
        .filter((sc) => sc.parentId == product.subCategoryId)
        .map((sc) => ({ label: sc.name, value: sc.id }))
    );

    if (product.image) {
      const uploadFile: UploadFile = {
        url: product.image,
        uid: product.image,
        status: "done",
        name: product.image,
      };
      setFileList([uploadFile]);
    }
    form.setFieldsValue({
      ...product,
      image: undefined,
    });
  }, [product, form, categoryQuery.data, subCategories, subCategoriesLv2]);
  if (
    categoryQuery.isPending ||
    brandQuery.isPending ||
    productQuery.isPending
  ) {
    return <Loading />;
  }
  if (!product) {
    return <Navigate to="/404" />;
  }

  function handleMainCategoryChange(value: number) {
    const newCategoryOptions = subCategories
      .filter((c) => c.parentId == value)
      .map((c) => ({ label: c.name, value: c.id }));
    setSubCategoryOptions(newCategoryOptions);
    setCategoryOptions([]);
    form.setFieldsValue({
      mainCategoryId: value,
      subCategoryId: undefined,
      categoryId: undefined,
    });
  }
  function handleSubCategoryChange(value: number) {
    form.setFieldsValue({
      subCategoryId: value,
      categoryId: undefined,
    });
    if (form.getFieldValue("mainCategoryId") == undefined) {
      setCategoryOptions([]);
      return;
    }
    const newCategoryOptions = subCategoriesLv2
      .filter((c) => c.parentId == value)
      .map((c) => ({ label: c.name, value: c.id }));
    setCategoryOptions(newCategoryOptions);
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("description", values.description?.toString() || "");
    formData.append("name", values.name);
    formData.append("code", values.code || "");
    formData.append("purchasePrice", values.purchasePrice?.toString() || "");
    formData.append("salePrice", values.salePrice?.toString() || "");
    formData.append("quantity", values.quantity?.toString() || "");
    formData.append("status", values.status.toString());
    formData.append("categoryId", values.categoryId.toString());
    formData.append("mainCategoryId", values.mainCategoryId.toString());
    formData.append("subCategoryId", values.subCategoryId.toString());
    formData.append("brandId", values.brandId.toString());
    formData.append("type", values.type.toString());

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    if (
      values.image &&
      values.image.file.status === "removed" &&
      product.image
    ) {
      formData.append("imageRemove", product.image);
    }
    formData.append("_method", "PUT");
    const res = await request<Product>({
      url: "/products/" + productId,
      method: "POST",
      data: formData,
    });

    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={error} />,
        duration: 5,
      });
      return;
    }
    message.success("Product updated successfully");
    navigate("/products");
  };

  return (
    <div className="my-3">
      <PageTitle title="Edit Product" />
      <div className=" form-layout">
        <Form
          onFinish={onFinish}
          name="Create Product"
          title="Create Product"
          labelAlign="right"
          layout="vertical"
          labelWrap={true}
          form={form}
        >
          <div className="form-layout-form">
            <Form.Item<Product>
              label="Product Name"
              name="name"
              rules={[{ required: true }]}
            >
              <Input placeholder="name..." />
            </Form.Item>
            <Form.Item<Product> label="Product Code" name="code">
              <Input placeholder="Product code..." />
            </Form.Item>
            <Form.Item<Product> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>

            <Form.Item<Product>
              label="Main Category"
              name="mainCategoryId"
              rules={[{ required: true }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                onChange={handleMainCategoryChange}
                options={mainCatgoryOptions}
              />
            </Form.Item>
            <Form.Item<Product>
              label="Sub Category"
              name="subCategoryId"
              rules={[{ required: true }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                onChange={handleSubCategoryChange}
                options={subCategoryOptions}
              />
            </Form.Item>

            <Form.Item<Product>
              label="Category"
              name="categoryId"
              rules={[{ required: true }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={categoryOptions}
              />
            </Form.Item>
            <Form.Item<Product>
              label="Brand"
              name="brandId"
              rules={[{ required: true }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={brandOptions}
              />
            </Form.Item>
            <Form.Item<Product> label="Purchase Price" name="purchasePrice">
              <InputNumber
                min={0}
                placeholder="Purchase Price..."
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item<Product>
              label="Sale Price"
              name="salePrice"
              rules={[{ required: true }]}
            >
              <InputNumber
                min={0}
                placeholder="Sale Price..."
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item<Product>
              label="Quantity"
              name="quantity"
              rules={[{ required: true }]}
            >
              <InputNumber
                min={0}
                placeholder="quantity..."
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item<Product>
              label="Type"
              name="type"
              rules={[{ required: true }]}
            >
              <Select
                options={getOptionFromEnum(ProductType)}
                placeholder="Select Type..."
              />
            </Form.Item>
            <Form.Item<Product> label="Status" name="status">
              <Select
                options={getOptionFromEnum(ActiveStatus)}
                placeholder="Select Status..."
              />
            </Form.Item>
            <Form.Item<Product> label="Image" name="image">
              <Upload
                onChange={(info) => {
                  const fileList = info.fileList;
                  setFileList(fileList);
                }}
                className="cursor-pointer"
                listType="picture-circle"
                fileList={fileList}
                maxCount={1}
              >
                <UploadButton loading={false} />
              </Upload>
            </Form.Item>
          </div>
          <SubmitButtonGroup onCancel={() => navigate("/products")} />
        </Form>
      </div>
    </div>
  );
}
