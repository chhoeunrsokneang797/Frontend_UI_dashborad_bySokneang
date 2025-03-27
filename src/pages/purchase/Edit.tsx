import {
  Form,
  Select,
  FormProps,
  DatePicker,
  InputNumber,
  message,
} from "antd";
import type { FormError, Purchase } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Navigate, useNavigate, useParams } from "react-router";
import { getOptionFromEnum } from "../../util";
import { PaymentType } from "../../enums/paymentType";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getPurchaseById } from "../../requests/purchase";
import { getAllProduct } from "../../requests/product";
import DisplayErrorMessage from "../../components/DisplayFormError";
import dayjs from "dayjs";
import Loading from "../../components/Loading";

export default function EditPurchasePage() {
  const { id } = useParams();
  const purchaseId = Number(id);
  const navigate = useNavigate();

  const [purchaseQuery, productQuery] = useQueries({
    queries: [
      {
        queryKey: ["purchases", id],
        queryFn: () => getPurchaseById(purchaseId),
      },
      {
        queryKey: ["products"],
        queryFn: getAllProduct,
      },
    ],
  });

  const purchase = purchaseQuery?.data?.data;
  const products = productQuery?.data?.data;

  if (purchaseQuery.isPending || productQuery.isPending) {
    return <Loading />;
  }

  if (!purchase) {
    return <Navigate to="/404" />;
  }

  const onFinish: FormProps<Purchase>["onFinish"] = async (values) => {
    const paymentDate = values.paymentDate
      ? dayjs(values.paymentDate).format("YYYY-MM-DD")
      : "";
    const purchaseDate = values.purchaseDate
      ? dayjs(values.purchaseDate).format("YYYY-MM-DD")
      : "";
    const res = await request<Purchase>({
      url: `/purchases/${purchaseId}`,
      method: "PUT",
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
    }
    message.success("Purchase updated successfully");
    navigate("/purchases");
  };

  return (
    <div className="my-3">
      <PageTitle title="Edit Purchase" />
      <div className="form-layout">
        <Form
          initialValues={ {
            productId: purchase.productId,
            quantity: purchase?.quantity,
            discount: purchase?.discount,
            paymentType: purchase.paymentType,
            purchaseDate: purchase.purchaseDate
              ? dayjs(purchase.purchaseDate)
              : "",
            paymentDate: purchase.paymentDate
              ? dayjs(purchase.paymentDate)
              : "",
          } }
          onFinish={ onFinish }
          name="Edit Purchase"
          labelAlign="right"
          labelWrap={ true }
          layout="vertical"
        >
          <div className="form-layout-form">
            <Form.Item<Purchase>
              label="Product Name"
              name="productId"
              rules={ [{ required: true, message: "Please select a product" }] }
            >
              <Select
                placeholder="Product Name..."
                options={ products?.map((product) => ({
                  value: product.id,
                  label: product.name,
                })) }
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
                placeholder="quantity..."
                style={ { width: "100%" } }
                min={ 1 }
              />
            </Form.Item>

            <Form.Item<Purchase> label="Discount" name="discount">
              <InputNumber
                prefix="$"
                placeholder="Discount..."
                style={ { width: "100%" } }

              />
            </Form.Item>

            <Form.Item<Purchase> label="Payment Type" name="paymentType">
              <Select
                options={ getOptionFromEnum(PaymentType) }
                placeholder="Select payment type..."
              />
            </Form.Item>

            <Form.Item<Purchase> label="Payment Date" name="paymentDate">
              <DatePicker
                className="w-full"
                placeholder="Payment Date..."
                format="DD-MM-YYYY"
              />
            </Form.Item>
          </div>

          <Form.Item label={ null }>
            <SubmitButtonGroup onCancel={ () => navigate("/purchases") } />
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}

// http://backend.ametava.com
// email:sale1@test.com
// password:123456
