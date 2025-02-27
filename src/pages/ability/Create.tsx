import { useNavigate } from "react-router";
import MainPage from "../../layouts/MainPage";
import { Form, Input } from "antd";
import { Ability } from "../../types";
import { request } from "../../util/request";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";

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
    if (res instanceof Error) {
      console.log(res);
      return;
    }
    return navigate("/abilities");
  };
  return (
    <MainPage>
      <Form onFinish={onFinish} title="Create Ability">
        <Form.Item label={null} className="input-grid">
          <Form.Item<Ability> label="Action" name="action" rules={[{ required: true }]}>
            <Input placeholder="Action..." />
          </Form.Item>
        </Form.Item>
        <SubmitButtonGroup
          onCancel={() => {
            navigate("/abilities");
          }}
        />
      </Form>
    </MainPage>
  );
}
