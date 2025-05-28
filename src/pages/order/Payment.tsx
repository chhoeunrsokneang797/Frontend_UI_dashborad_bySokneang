import { Button, DatePicker, Form, message } from "antd";
import type { FormProps, UploadFile } from "antd";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router";

import DisplayErrorMessage from "../../components/DisplayFormError";
import PageTitle from "../../components/PageTitle";
import type { FormError, Order } from "../../types";

import { UploadChangeParam } from "antd/es/upload";
import { request } from "../../util/request";
import { useState } from "react";
import UploadButton from "../../components/UploadButton";
import Upload from "antd/es/upload/Upload";

type UploadData = {
  image?: UploadChangeParam<UploadFile>;
  date: string;
};

export default function PaymentPage() {
  const { id } = useParams();

  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  if (!id) {
    return null;
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("orderId", id);
    const date = values.date ? dayjs(values.date).format("YYYY-MM-DD") : "";
    if (date) {
      formData.append("date", date);
    }

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }

    const res = await request<Order>({
      url: `/orders/${id}/payment`,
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

    message.success("Order Payment created successfully");
    navigate("/orders");
  };

  const handleCancel = () => {
    navigate("/orders");
  };

  return (
    <div className="form-layout">
      <PageTitle title="Create Order Payment" />
      <Form
        onFinish={onFinish}
        layout="vertical"
        initialValues={{
          date: dayjs(),
        }}
      >
        <div className="form-layout-form">
          <Form.Item<UploadData>
            label="Date"
            name="date"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <DatePicker
              className="w-full"
              placeholder="Date..."
              format="DD-MM-YYYY"
            />
          </Form.Item>

          <Form.Item<UploadData> label="Image" name="image">
            <Upload
              onChange={(info) => {
                const fileList = info.fileList;
                setFileList(fileList);
              }}
              className="cursor-pointer"
              listType="picture-circle"
              fileList={fileList}
              maxCount={1}
              beforeUpload={() => false} // Prevent auto upload
            >
              <UploadButton loading={false} />
            </Upload>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              style={{ marginRight: "8px" }}
            >
              Create
            </Button>
            <Button onClick={handleCancel}>Cancel</Button>
          </Form.Item>
        </div>
      </Form>
    </div>
  );
}
