import { Button, Form, Input, Select, Upload, FormProps } from "antd";
import { Product } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useSuspenseQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import MainPage from "../../layouts/MainPage";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { useNavigate } from "react-router";

type UploadData = Omit<Product, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [brandQuery, categoryQuery] = useSuspenseQueries({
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
  // high order function  sort foreach map filter reduce
  const brandOptions = brandQuery.data
    .filter((b) => b.status.toLowerCase() == "active")
    .map((brand) => ({
      label: brand.name,
      value: brand.id,
    }));
  const categoryOptions = categoryQuery.data
    .filter((c) => c.status.toLowerCase() == "active")
    .map((category) => ({
      label: category.name,
      value: category.id,
    }));

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("description", values.description?.toString() || "");
    formData.append("productName", values.productName);
    formData.append("purchasePrice", values.purchasePrice?.toString() || "");
    formData.append("salePrice", values.salePrice.toString());
    formData.append("quantity", values.quantity.toString());
    // formData.append("discount", values.discount.toString());
    formData.append("categoryId", values.categoryId.toString());
    formData.append("brandId", values.brandId.toString());

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }

    const res = await request<Product>({
      url: "/products",
      method: "POST",
      data: formData,
    });
    if (res instanceof Error) {
      console.log(res);
      return;
    }
    navigate("/products");
  };

  return (
    <MainPage loading={categoryQuery.isPending || brandQuery.isPending}>
      <div className="my-3">
        <PageTitle title="Create Product" />
        <Form
          onFinish={onFinish}
          name="Create Product"
          title="Create Product"
          labelAlign="right"
          labelWrap={true}
          labelCol={{ span: 5 }}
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

            <Form.Item<Product> label="Category" name="categoryId">
              <Select options={categoryOptions} />
            </Form.Item>
            <Form.Item<Product> label="Brand" name="brandId">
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
          <Form.Item label={null}>
            <div className="space-x-3 text-center">
              <Button htmlType="button" type="primary" danger>
                Cancel
              </Button>
              <Button htmlType="submit" type="primary">
                Submit
              </Button>
            </div>
          </Form.Item>
        </Form>
      </div>
    </MainPage>
  );
}
