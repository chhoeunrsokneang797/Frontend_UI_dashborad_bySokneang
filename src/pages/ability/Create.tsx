import { useNavigate } from "react-router";
import { Form, Input, message } from "antd";
import type { Ability, FormError } from "../../types";
import { request } from "../../util/request";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import PageTitle from "../../components/PageTitle";
import DisplayErrorMessage from "../../components/DisplayFormError";

export default function CreateAbilityPage() {
  const navigate = useNavigate();

  const onFinish = async (values: Ability) => {
    const res = await request({
      url: "/abilities",
      method: "POST",
      data: {
        action: values.action,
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
    message.success("Ability created successfully");
    navigate("/abilities");
  };
  return (
    <div className="my-3">
      <PageTitle title="Create Ability" />
      <Form onFinish={ onFinish } name="Create Brand" title="Create Brand" labelAlign="right" labelWrap={ true } labelCol={ { span: 5 } }>
        <div className="input-form">
          <Form.Item label={ null } className="input-grid">
            <Form.Item<Ability> label="Action" name="action" rules={ [{ required: true }] }>
              <Input placeholder="Action..." />
            </Form.Item>
          </Form.Item>
          <SubmitButtonGroup
            onCancel={ () => {
              navigate("/abilities");
            } }
          />
        </div>
      </Form>
    </div>
  );
}
