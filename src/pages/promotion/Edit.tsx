import { Form, FormProps, DatePicker, InputNumber, message, Input } from "antd";
import type { FormError, Promotion } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Navigate, useNavigate, useParams } from "react-router";

import SubmitButtonGroup from "../../components/SubmitButtonGroup";

import DisplayErrorMessage from "../../components/DisplayFormError";
import dayjs from "dayjs";
import Loading from "../../components/Loading";
import { getPromotionById } from "../../requests/promotion";
import { useForm } from "antd/es/form/Form";
import { useEffect } from "react";

export default function EditPromotionPage() {
  const { id } = useParams();
  const promotionId = Number(id);
  const navigate = useNavigate();
  const [form] = useForm();

  const promotionQuery = useQuery({
    queryKey: ["promotions", id],
    queryFn: () => getPromotionById(promotionId),
  });
  const promotion = promotionQuery?.data?.data;
  useEffect(() => {
    if (!promotion) return;
    form.setFieldsValue({
      ...promotion,
      startDate: dayjs(promotion.startDate),
      endDate: dayjs(promotion.endDate),
    });
  }, [form, promotion]);

  if (promotionQuery.isPending) {
    return <Loading />;
  }

  if (!promotion) {
    return <Navigate to="/404" />;
  }

  const onFinish: FormProps<Promotion>["onFinish"] = async (values) => {
    const res = await request<Promotion>({
      url: `/promotions/${promotionId}`,
      method: "PUT",
      data: {
        ...values,
        startDate: dayjs(values.startDate).format("YYYY-MM-DD"),
        endDate: dayjs(values.endDate).format("YYYY-MM-DD"),
      },
    });

    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
    }
    message.success("Promotion updated successfully");
    navigate("/promotions");
  };

  return (
    <div className="my-3">
      <PageTitle title="Edit Purchase" />
      <div className="form-layout">
        <Form
          onFinish={ onFinish }
          name="Edit Promotion"
          labelAlign="right"
          labelWrap={ true }
          layout="vertical"
          form={ form }
        >
          <div className="form-layout-form">
            <Form.Item<Promotion>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<Promotion> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>

            <Form.Item<Promotion>
              rules={ [{ required: true }] }
              label="Start Date"
              name="startDate"
            >
              <DatePicker
                className="w-full"
                placeholder="Start Date..."
                format="DD-MM-YYYY"
              />
            </Form.Item>
            <Form.Item<Promotion>
              rules={ [{ required: true }] }
              label="End Date"
              name="endDate"
            >
              <DatePicker
                className="w-full"
                placeholder="End Date..."
                format="DD-MM-YYYY"
              />
            </Form.Item>

            <Form.Item<Promotion>
              rules={ [{ required: true }] }
              label="Discount"
              name="discount"
            >
              <InputNumber
                suffix="%"
                min={ 0 }
                max={ 100 }
                placeholder="Discount..."
                style={ { width: "100%" } }
              />
            </Form.Item>
          </div>

          <Form.Item label={ null }>
            <SubmitButtonGroup onCancel={ () => navigate("/promotions") } />
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
