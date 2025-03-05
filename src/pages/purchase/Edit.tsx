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

  const purchaseQuery = useQueries({
    queries: [
      {
        queryKey: ["purchases", purchaseId],
        queryFn: () => getPurchaseById(purchaseId),
      },
    ],
  });

  const onFinish: FormProps<Purchase>["onFinish"] = async (values) => {
    const formData = new FormData();

    if (values.quantity != undefined) {
      formData.append("quantity", values.quantity.toString());

      formData.append("productId", values.productId.toString());
      formData.append("purchaseDate", values.purchaseDate?.toString() || "");
      formData.append("discount", values.discount?.toString() || "");
      formData.append("paymentType'", values.paymentType.toString());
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
          quantity: purchase.quantity,
          productId: purchase.productId,
        }}
      >
        <div className="input-form">
          <Form.Item<Purchase>
            label="productName"
            name="productName"
            rules={[{ required: true }]}
          >
            <Input placeholder="productName..." />
          </Form.Item>
          <Form.Item<Purchase> label="Description" name="description">
            <Input placeholder="Description..." />
          </Form.Item>

          <Form.Item<Purchase> label="purchasePrice" name="purchasePrice">
            <Input placeholder="purchasePrice..." />
          </Form.Item>
          <Form.Item<Purchase> label="" name="">
            <Input placeholder="..." />
          </Form.Item>
          <Form.Item<Purchase> label="quantity" name="quantity">
            <Input placeholder="quantity..." />
          </Form.Item>
        </div>
        <SubmitButtonGroup onCancel={() => navigate("/purchases")} />
      </Form>
    </div>
  );
}
