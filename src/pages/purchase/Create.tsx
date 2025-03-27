import { request } from "../../util/request";
import type { FormError, Purchase } from "../../types";
import {
  Button,
  Form,
  FormProps,
  Select,
  DatePicker,
  message,
  InputNumber,
} from "antd";
import PageTitle from "../../components/PageTitle";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { getAllProduct } from "../../requests/product";
import { getOptionFromEnum } from "../../util";
import { PaymentType } from "../../enums/paymentType";
import DisplayErrorMessage from "../../components/DisplayFormError";
import dayjs from "dayjs";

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
    const paymentDate = values.paymentDate
      ? dayjs(values.paymentDate).format("YYYY-MM-DD")
      : "";
    const purchaseDate = values.purchaseDate
      ? dayjs(values.purchaseDate).format("YYYY-MM-DD")
      : "";
    const res = await request<Purchase>({
      url: "/purchases",
      method: "POST",
      data: {
        ...values,
        purchaseDate,
        paymentDate,
      },
    });
    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("Purchase created successfully");
    navigate("/purchases");
  };

  return (
    <div className="my-3 ">
      <PageTitle title="Create Purchase" />
      <div className=" form-layout">
        <Form
          onFinish={ onFinish }
          name="Create Purchase"
          title="Create Purchase"
          labelAlign="right"
          layout="vertical"
          labelWrap={ true }
          labelCol={ { span: 8 } }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <Form.Item<Purchase>
              label="Product"
              name="productId"
              rules={ [{ required: true }] }
            >
              <Select
                options={ productOptions }
                placeholder="Select Product..."
              />
            </Form.Item>

            <Form.Item<Purchase> label="Purchase Date" name="purchaseDate">
              <DatePicker
                className="w-full"
                placeholder="Purchase Date..."
                format="DD-MM-YYYY"
              />
            </Form.Item>

            <Form.Item<Purchase>
              label="Quantity"
              name="quantity"
              rules={ [{ required: true }] }
            >
              <InputNumber
                style={ { width: "100%" } }
                placeholder="quantity..."
                min={ 1 }
              />
            </Form.Item>
            <Form.Item<Purchase> label="Discount" name="discount">
              <InputNumber
                style={ { width: "100%" } }
                prefix="$"
                placeholder="discount..."
                min={ 0 }
              />
            </Form.Item>
            <Form.Item<Purchase> label="Payment Type" name="paymentType">
              <Select
                options={ getOptionFromEnum(PaymentType) }
                placeholder="Select payment type..."
              />
            </Form.Item>
            <Form.Item<Purchase> label="Payment Date" name="paymentDate">
              <DatePicker className="w-full" placeholder="Payment Date..." />
            </Form.Item>
          </div>
          <Form.Item label={ null }>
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
    </div>
  );
}
