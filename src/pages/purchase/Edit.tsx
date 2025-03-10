import {
  Form,
  Input,
  Select,
  FormProps,
  DatePicker,
  Spin,
  Modal,
  InputNumber,
} from "antd";
import { Purchase } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Navigate, useNavigate, useParams } from "react-router";
import { createDate, getOptionFromEnum } from "../../util";
import { PaymentType } from "../../enums/paymentType";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getPurchaseById } from "../../requests/purchase";
import { getAllProduct } from "../../requests/product";

export default function EditPurchasePage() {
  const { id } = useParams();
  const purchaseId = Number(id);
  const navigate = useNavigate();

  const { data, isPending } = useQuery({
    queryKey: ["purchases", id],
    queryFn: () => getPurchaseById(purchaseId),
  });
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: getAllProduct,
  });

  const purchase = data?.data;

  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  if (!purchase) {
    return <Navigate to="/404" />;
  }

  const onFinish: FormProps<Purchase>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("productId", values.productId.toString());
    formData.append("purchaseDate", createDate(values.purchaseDate));
    formData.append("quantity", values.quantity.toString());
    formData.append("discount", values.discount?.toString() ?? "0");
    formData.append("paymentType", values.paymentType.toString());
    formData.append("paymentDate", createDate(values.paymentDate));
    formData.append("_method", "PUT");

    const res = await request<Purchase>({
      url: `/purchases/${purchaseId}`,
      method: "POST",
      data: formData,
    });

    if (res.error) {
      Modal.error({
        title: "Error",
        content: "Failed to update purchase. Please try again.",
      });
      return;
    }

    Modal.success({
      title: "Success",
      content: "Purchase updated successfully",
    });

    navigate("/purchases");
  };

  return (
    <div className="my-3">
      <PageTitle title="Edit Purchase" />
      <Form
        initialValues={{
          productId: purchase.productId,
          quantity: purchase?.quantity,
          discount: purchase?.discount,
          paymentType: purchase.paymentType || PaymentType["On Site"],
        }}
        onFinish={onFinish}
        name="Edit Purchase"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
      >
        <div className="input-form">
          <Form.Item<Purchase>
            label="Product Name"
            name="productId"
            rules={[{ required: true, message: "Please select a product" }]}
          >
            <Select
              placeholder="Product Name..."
              options={products?.data?.map((product) => ({
                value: product.id,
                label: product.productName,
              }))}
            />
          </Form.Item>

          <Form.Item<Purchase> label="Purchase Date" name="purchaseDate">
            <DatePicker placeholder="Purchase Date..." format="DD-MM-YYYY" />
          </Form.Item>

          <Form.Item<Purchase>
            label="Quantity"
            name="quantity"
            // rules={[{ required: true }]}
          >
            <Input placeholder="quantity..." />
          </Form.Item>

          <Form.Item<Purchase>
            label="Discount"
            name="discount"
            // rules={[
            //   {
            //     type: "number",
            //     min: 0,
            //     message: "Discount cannot be less than 0",
            //   },
            // ]}
          >
            <InputNumber
              prefix="$"
              placeholder="Discount..."
              style={{ width: "100%" }}
              min={0}
            />
          </Form.Item>

          <Form.Item<Purchase> label="Payment Type" name="paymentType">
            <Select
              options={getOptionFromEnum(PaymentType)}
              placeholder="Select payment type..."
            />
          </Form.Item>

          <Form.Item<Purchase> label="Payment Date" name="paymentDate">
            <DatePicker placeholder="Payment Date..." />
          </Form.Item>
        </div>

        <Form.Item label={null}>
          <SubmitButtonGroup onCancel={() => navigate("/purchases")} />
        </Form.Item>
      </Form>
    </div>
  );
}
