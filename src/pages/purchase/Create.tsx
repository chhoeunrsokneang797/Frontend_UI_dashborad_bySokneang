import { request } from "../../util/request";
import { FormError, Purchase } from "../../types";
import { Button, Form, FormProps, Select, DatePicker, message, InputNumber } from "antd";
import PageTitle from "../../components/PageTitle";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { getAllProduct } from "../../requests/product";
import { createDate, getOptionFromEnum } from "../../util";
import { PaymentType } from "../../enums/paymentType";
import DisplayErrorMessage from "../../components/DisplayFormError";

export default function CreatePurchasePage() {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ["products"],
    queryFn: getAllProduct,
  });
  const products = data?.data ?? [];
  const productOptions = products.map((product) => ({
    label: product.name,
    value: product.id,
  }));

  const onFinish: FormProps<Purchase>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("productId", values.productId.toString());
    formData.append("purchaseDate", createDate(values.purchaseDate));
    formData.append("quantity", values.quantity.toString());
    formData.append("discount", values.discount?.toString() || "0");
    formData.append("paymentType", values.paymentType.toString());
    formData.append("paymentDate", createDate(values.paymentDate));

    const res = await request<Purchase>({
      url: "/purchases",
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
    message.success("Purchase created successfully");
    navigate("/purchases");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Purchase" />
      <Form onFinish={onFinish} name="Create Purchase" title="Create Purchase" labelAlign="right" labelWrap={true} labelCol={{ span: 5 }}>
        <div className="input-form">
          <Form.Item<Purchase> label="Product" name="productId" rules={[{ required: true }]}>
            <Select options={productOptions} placeholder="Select Product..." />
          </Form.Item>

          <Form.Item<Purchase> label="Purchase Date" name="purchaseDate">
            <DatePicker className="w-full" placeholder="Purchase Date..." format="DD-MM-YYYY" />
          </Form.Item>

          <Form.Item<Purchase> label="Quantity" name="quantity" rules={[{ required: true }]}>
            <InputNumber style={{ width: "100%" }} placeholder="quantity..." />
          </Form.Item>
          <Form.Item<Purchase> label="discount" name="discount">
            <InputNumber style={{ width: "100%" }} prefix="$" placeholder="discount..." />
          </Form.Item>
          <Form.Item<Purchase> label="paymentType" name="paymentType">
            <Select options={getOptionFromEnum(PaymentType)} placeholder="Select payment type..." />
          </Form.Item>
          <Form.Item<Purchase> label="paymentDate" name="paymentDate">
            <DatePicker className="w-full" placeholder="Payment Date..." />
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
  );
}
