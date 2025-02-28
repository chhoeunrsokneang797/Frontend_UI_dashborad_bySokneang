import { useNavigate } from "react-router";
import { Form, Input } from "antd";
import { Ability } from "../../types";
import { request } from "../../util/request";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import PageTitle from "../../components/PageTitle";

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
      console.log(res);
      return;
    }
    return navigate("/abilities");
  };
  return (
    <div className="my-3">
      <PageTitle title="Create Ability" />
      <Form
        onFinish={onFinish}
        name="Create Brand"
        title="Create Brand"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
      >
        <div className="input-form">
          <Form.Item label={null} className="input-grid">
            <Form.Item<Ability>
              label="Action"
              name="action"
              rules={[{ required: true }]}
            >
              <Input placeholder="Action..." />
            </Form.Item>
          </Form.Item>
          <SubmitButtonGroup
            onCancel={() => {
              navigate("/abilities");
            }}
          />
        </div>
      </Form>
    </div>
  );
}
