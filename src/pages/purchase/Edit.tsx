import { Form, Input, Select, Upload, FormProps, Spin } from "antd";
import { Purchase } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState } from "react";
import { UploadFile } from "antd/es/upload";
import { Navigate, useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getAllProduct } from "../../requests/product";
import { config } from "../../util/config";
import { getStatusOptions } from "../../util";
import { getAllUser } from "../../requests/user";
import { getPurchaseById } from "../../requests/purchase";

export default function EditPurchasePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const purchaseId = Number(id);
  // const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [purchaseQuery, userQuery, productQuery] = useQueries({
    queries: [
      {
        queryKey: ["purchases", purchaseId],
        queryFn: () => getPurchaseById(purchaseId),
      },
      {
        queryKey: ["product", id],
        queryFn: getAllProduct,
      },
      {
        queryKey: ["users"],
        queryFn: getAllUser,
      },
    ],
  });
  const purchase = purchaseQuery.data?.data;
  const product = productQuery.data?.data;
  const user = userQuery.data?.data;

  const productOptions = products
    .filter((b) => b.statusText.toLowerCase() == "active")
    .map((product) => ({
      label: product.name,
      value: product.id,
    }));
  const userOptions = users
    .filter((c) => c.statusText.toLowerCase() == "active")
    .map((user) => ({
      label: user.name,
      value: user.id,
    }));

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("description", values.description?.toString() || "");
    formData.append("productName", values.productName);
    if (values.purchasePrice != undefined) {
      formData.append("purchasePrice", values.purchasePrice.toString());
    }
    if (values.salePrice != undefined) {
      formData.append("salePrice", values.salePrice.toString());
    }
    if (values.quantity != undefined) {
      formData.append("quantity", values.quantity.toString());
    }
    if (values.status != undefined) {
      formData.append("status", values.status.toString());
    }
    formData.append("productId", values.productId.toString());
    formData.append("UserId", values.UserId.toString());

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    formData.append("_method", "PUT");
    const res = await request<Purchase>({
      url: "/purchases/" + purchaseId,
      method: "POST",
      data: formData,
    });
    if (res.error) {
      console.log(res);
      return;
    }
    navigate("/purchases");
  };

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
        <SubmitButtonGroup onCancel={() => navigate("/purchases")} />
      </Form>
    </div>
  );
}
