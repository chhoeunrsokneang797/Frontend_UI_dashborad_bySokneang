import { request } from "../../util/request";
import type { FormError, Role } from "../../types";
import { Form, Input, FormProps, message } from "antd";
import PageTitle from "../../components/PageTitle";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useNavigate } from "react-router";
import DisplayErrorMessage from "../../components/DisplayFormError";

export default function CreateRolePage() {
  const navigate = useNavigate();
  const onFinish: FormProps["onFinish"] = async (values) => {
    const formData = new FormData();

    formData.append("name", values.name);
    if (values.description) {
      formData.append("description", values.description);
    }

    const res = await request<Role>({
      url: "/roles",
      method: "POST",
      data: formData,
    });
    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("Role created successfully");
    navigate("/roles");
  };
  return (
    <div className="my-3">
      <PageTitle title="Create Role" />
      <div className=" bg-white  p-6 rounded-lg md:max-w-2xl md:max-h-2xl  lg:max-w-3xl max-h-11/12 mx-auto">
        <Form
          onFinish={ onFinish }
          name="Create Role"
          title="Create Role"
          layout="vertical"
          labelAlign="right"
          labelWrap={ true }
          labelCol={ { span: 5 } }
        >
          <div className="input-form">
            <Form.Item<Role>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<Role> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
          </div>
          <SubmitButtonGroup onCancel={ () => navigate("/roles") } />
        </Form>
      </div>
    </div>
  );
}
