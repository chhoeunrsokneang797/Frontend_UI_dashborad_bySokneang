import { Form, Input, Select, Upload, FormProps, Spin, Modal } from "antd";
import { Product, Option } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { useNavigate } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { ActiveStatus } from "../../enums/activeStatus";
import { getOptionFromEnum } from "../../util";
import { ProductType } from "../../enums/productType";

type UploadData = Omit<Product, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [form] = Form.useForm<UploadData>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState<Option[]>([]);
  const [brandQuery, categoryQuery] = useQueries({
    queries: [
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
  if (categoryQuery.isPending || brandQuery.isPending) {
    return <Spin fullscreen={true} />;
  }
  const brands = brandQuery.data?.data ?? [];
  const categories = categoryQuery.data?.data ?? [];
  const brandOptions = brands
    .filter((b) => b.status == ActiveStatus.Active)
    .map((brand) => ({
      label: brand.name,
      value: brand.id,
    }));
  const mainCatgoryOptions = categories
    .filter((c) => c.status == ActiveStatus.Active)
    .map((c) => ({ label: c.name, value: c.id }));
  const subCategories = categories.flatMap((c) => c.subCategories) ?? [];
  const subCategoriesLv2 =
    categories.flatMap((c) =>
      c.subCategories.flatMap((sc) => sc.subCategories)
    ) ?? [];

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
    formData.append("productName", values.productName);
    formData.append("purchasePrice", values.purchasePrice?.toString() || "");
    formData.append("salePrice", values.salePrice.toString());
    formData.append("quantity", values.quantity.toString());
    formData.append("categoryId", values.categoryId.toString());
    formData.append("brandId", values.brandId.toString());
    formData.append("mainCategoryId", values.mainCategoryId.toString());
    formData.append("subCategoryId", values.subCategoryId.toString());
    formData.append("type", values.type.toString());
    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }

    const res = await request<Product>({
      url: "/products",
      method: "POST",
      data: formData,
    });
    if (res.error) {
      // console.log(res.error.response?.data.errors);
      Modal.error({
        title: "Error",
        content: "Failed to Create product. Please try again later.",
      });
      return;
    }
    Modal.success({
      title: "Success",
      content: "Product Create successfully.",
    });

    navigate("/products");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Product" />
      <Form
        onFinish={onFinish}
        name="Create Product"
        title="Create Product"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
        form={form}
      >
        <div className="input-form">
          <Form.Item<Product>
            label="productName"
            name="productName"
            rules={[{ required: true }]}
          >
            <Input placeholder="productName..." />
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
              onChange={handleSubCategoryChange}
              options={subCategoryOptions}
            />
          </Form.Item>

          <Form.Item<Product>
            label="Category"
            name="categoryId"
            rules={[{ required: true }]}
          >
            <Select options={categoryOptions} />
          </Form.Item>
          <Form.Item<Product>
            label="Brand"
            name="brandId"
            rules={[{ required: true }]}
          >
            <Select options={brandOptions} />
          </Form.Item>
          <Form.Item<Product>
            label="Type"
            name="type"
            rules={[{ required: true }]}
          >
            <Select
              defaultValue={ProductType.Normal}
              options={getOptionFromEnum(ProductType)}
            />
          </Form.Item>
          <Form.Item<Product> label="purchasePrice" name="purchasePrice">
            <Input placeholder="purchasePrice..." />
          </Form.Item>
          <Form.Item<Product> label="Sale Price" name="salePrice">
            <Input placeholder="Sale Price..." />
          </Form.Item>
          <Form.Item<Product> label="quantity" name="quantity">
            <Input placeholder="quantity..." />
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
  );
}
