import { request } from "../../util/request";
import { Purchase } from "../../types";
import {
  Button,
  Form,
  Input,
  FormProps,
  Select,
  DatePicker,
  Modal,
} from "antd";
import PageTitle from "../../components/PageTitle";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { getAllProduct } from "../../requests/product";
import { createDate, getOptionFromEnum } from "../../util";
import { PaymentType } from "../../enums/paymentType";

export default function CreatePurchasePage() {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ["products"],
    queryFn: getAllProduct,
  });
  const products = data?.data ?? [];
  const productOptions = products.map((product) => ({
    label: product.productName,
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
      Modal.error({
        title: "Error",
        content: "Failed to Create purchase. Please try again later.",
      });
      return;
    }
    Modal.success({
      title: "Success",
      content: "Purchase create successfully.",
    });

    navigate("/purchases");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Purchase" />
      <Form
        onFinish={onFinish}
        name="Create Purchase"
        title="Create Purchase"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
      >
        <div className="input-form">
          <Form.Item<Purchase>
            label="Product"
            name="productId"
            rules={[{ required: true }]}
          >
            <Select options={productOptions} placeholder="Select Product..." />
          </Form.Item>

          <Form.Item>
            <Form.Item<Purchase> label="Purchase Date" name="purchaseDate">
              <DatePicker placeholder="Purchase Date..." format="DD-MM-YYYY" />
            </Form.Item>

            <Form.Item<Purchase>
              label="Quantity"
              name="quantity"
              rules={[{ required: true, min: 1 }]}
            >
              <Input placeholder="quantity..." />
            </Form.Item>
            <Form.Item<Purchase>
              label="discount"
              name="discount"
              rules={[{ min: 0 }]}
            >
              <Input prefix="$" placeholder="discount..." />
            </Form.Item>
          </Form.Item>
          <Form.Item<Purchase> label="paymentType" name="paymentType">
            <Select
              options={getOptionFromEnum(PaymentType)}
              placeholder="Select payment type..."
            />
          </Form.Item>
          <Form.Item<Purchase> label="paymentDate" name="paymentDate">
            <DatePicker placeholder="Payment Date..." />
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
