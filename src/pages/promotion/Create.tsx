import { request } from "../../util/request";
import type { FormError, Promotion } from "../../types";
import { Form, FormProps, DatePicker, message, InputNumber, Input } from "antd";
import PageTitle from "../../components/PageTitle";
import { useNavigate } from "react-router";

import DisplayErrorMessage from "../../components/DisplayFormError";
import dayjs from "dayjs";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";

export default function CreatePromotionPage() {
  const navigate = useNavigate();

  const onFinish: FormProps<Promotion>["onFinish"] = async (values) => {
    const res = await request<Promotion>({
      url: "/promotions",
      method: "POST",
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
      return;
    }
    message.success("Promotion created successfully");
    navigate("/promotions");
  };

  return (
    <div className="my-3 ">
      <PageTitle title="Create Promotion" />
      <div className=" form-layout">
        <Form
          onFinish={ onFinish }
          name="Create Promotion"
          title="Create Promotion"
          labelAlign="right"
          layout="vertical"
          labelWrap={ true }
          labelCol={ { span: 8 } }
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
