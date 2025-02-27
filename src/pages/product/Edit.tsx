import { Form, Input, Select, Upload, FormProps, Spin } from "antd";
import { Product } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useSuspenseQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getProductById } from "../../requests/product";
import { config } from "../../util/config";
import { getStatusOptions } from "../../util";

type UploadData = Omit<Product, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = Number(id);

  const [productQuery, brandQuery, categoryQuery] = useSuspenseQueries({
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
  const product = productQuery.data.data;
  const brands = brandQuery.data.data ?? [];
  const categories = categoryQuery.data.data ?? [];
  const [fileList, setFileList] = useState<UploadFile[]>(defaultImage);

  const brandOptions = brands
    .filter((b) => b.statusText.toLowerCase() == "active")
    .map((brand) => ({
      label: brand.name,
      value: brand.id,
    }));
  const categoryOptions = categories
    .filter((c) => c.statusText.toLowerCase() == "active")
    .map((category) => ({
      label: category.name,
      value: category.id,
    }));
  function defaultImage() {
    if (product && product.image) {
      const uploadFile: UploadFile = {
        url: config.imagePath + product.image,
        uid: product.image,
        status: "done",
        name: product.image,
      };
      return [uploadFile];
    }
    return [];
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("description", values.description?.toString() || "");
    formData.append("productName", values.productName);
    if (values.purchasePrice != undefined) {
      formData.append("purchasePrice", values.purchasePrice?.toString());
    }
    if (values.quantity != undefined) {
      formData.append("salePrice", values.salePrice.toString());
    }
    if (values.quantity != undefined) {
      formData.append("quantity", values.quantity.toString());
    }
    if (values.status != undefined) {
      formData.append("status", values.status.toString());
    }
    // formData.append("discount", values.discount.toString());
    formData.append("categoryId", values.categoryId.toString());
    formData.append("brandId", values.brandId.toString());

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    formData.append("_method", "PUT");
    const res = await request<Product>({
      url: "/products/" + productId,
      method: "POST",
      data: formData,
    });
    if (res.error) {
      console.log(res);
      return;
    }
    navigate("/products");
  };
  if (
    categoryQuery.isPending ||
    brandQuery.isPending ||
    productQuery.isPending
  ) {
    return <Spin fullscreen={true} />;
  }

  return (
    <div className="my-3">
      <PageTitle title="Edit Product" />
      <Form
        onFinish={onFinish}
        name="Create Product"
        title="Create Product"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
        initialValues={{
          productName: product?.productName,
          description: product?.description,
          categoryId: product?.categoryId,
          brandId: product?.brandId,
          purchasePrice: product?.purchasePrice,
          salePrice: product?.salePrice,
          quantity: product?.quantity,
          status: product?.status,
        }}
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
          <Form.Item<Product> label="purchasePrice" name="purchasePrice">
            <Input placeholder="purchasePrice..." />
          </Form.Item>
          <Form.Item<Product> label="Sale Price" name="salePrice">
            <Input placeholder="Sale Price..." />
          </Form.Item>
          <Form.Item<Product> label="quantity" name="quantity">
            <Input placeholder="quantity..." />
          </Form.Item>
          <Form.Item<Product> label="Status" name="status">
            <Select
              options={getStatusOptions()}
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
  );
}
