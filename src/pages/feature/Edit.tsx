import { useQuery } from "@tanstack/react-query";
import { getFeatureById } from "../../requests/feature";
import { useNavigate, useParams } from "react-router";
import { Feature, FormError } from "../../types";
import DisplayErrorMessage from "../../components/DisplayFormError";
import { Button, Form, Input, message } from "antd";
import { request } from "../../util/request";
import Loading from "../../components/Loading";

export default function EditFeature() {
  const { id } = useParams();
  const navigate = useNavigate();
  const featureId = Number(id);
  const [form] = Form.useForm();

  const featureQuery = useQuery({
    queryKey: ["feature", featureId],
    queryFn: () => getFeatureById(featureId),
  });
  const feature = featureQuery?.data?.data;

  const onFinish = async (values: Feature) => {
    const res = await request<Feature>({
      url: "/features/" + featureId,
      method: "PUT",
      data: values,
    });
    console.log(res);

    if (res.error) {
      const error = res.error?.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={error} />,
        duration: 5,
      });
    } else {
      message.success("Feature updated successfully");
      navigate("/features");
    }
  };

  const handleCancel = () => {
    navigate("/features");
  };
  if (featureQuery.isLoading) {
    return <Loading />;
  }

  return (
    <div>
      <h1>Edit Feature</h1>
      <div className="form-layout">
        <Form
          form={form}
          onFinish={onFinish}
          layout="vertical"
          initialValues={feature}
        >
          <div className="form-layout-form">
            <Form.Item<Feature>
              name="name"
              label="Feature Name"
              rules={[{ required: true, message: "Please enter feature name" }]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="description" label="Description">
              <Input.TextArea rows={4} />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit">
                Update
              </Button>
              <Button onClick={handleCancel} style={{ marginLeft: 8 }}>
                Cancel
              </Button>
            </Form.Item>
          </div>
        </Form>
      </div>
    </div>
  );
}
