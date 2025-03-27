import { Button, Form, Input, message } from "antd";
import DisplayErrorMessage from "../../components/DisplayFormError";
import type { Feature, FormError } from "../../types";

import { useNavigate } from "react-router";

import PageTitle from "../../components/PageTitle";
import { createFeature } from "../../requests/feature";

export default function CreateFeature() {
  const navigate = useNavigate();

  const onFinish = async (values: Feature) => {
    try {
      const formData = new FormData();

      formData.append("name", values.name);
      if (values.description) {
        formData.append("description", values.description || "");
      }

      const res = await createFeature(formData);

      if (res.error) {
        const error = res.error.response?.data as FormError;
        message.error({
          content: <DisplayErrorMessage error={ error } />,
          duration: 5,
        });
        return;
      }
      message.success("Feature created successfully");
      navigate("/features");
    } catch (err) {
      message.error("An unexpected error occurred. Please try again.");
      console.error(err);
    }
  };

  const handleCancel = () => {
    navigate("/features");
  };

  return (
    <div className="form-layout">
      <PageTitle title="Create Feature" />
      <Form onFinish={ onFinish } layout="vertical">
        <div className="form-layout-form">
          <Form.Item<Feature>
            label="Name"
            name="name"
            rules={ [{ required: true, message: "Please input feature name!" }] }
          >
            <Input placeholder="Name" />
          </Form.Item>
          <Form.Item<Feature>
            label="Description"
            name="description"
            className="h-20"
          >
            <Input placeholder="Description" />
          </Form.Item>
          <Form.Item<Feature> label={ null }>
            <Button
              type="primary"
              htmlType="submit"
              style={ { marginRight: "8px" } }
            >
              Create
            </Button>
            <Button onClick={ handleCancel }>Cancel</Button>
          </Form.Item>
        </div>
      </Form>
    </div>
  );
}
