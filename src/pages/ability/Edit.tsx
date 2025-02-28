import { useSuspenseQuery } from "@tanstack/react-query";
import { Navigate, useNavigate, useParams } from "react-router";
import { getAbilityById } from "../../requests/ablity";
import { Form, Input, Spin } from "antd";
import { Ability } from "../../types";
import { request } from "../../util/request";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";

export default function EditAbilityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const abilityId = Number(id);
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["ability", id],
    queryFn: () => getAbilityById(abilityId),
  });

  const brand = data.data;
  if (!brand) {
    return <Navigate to="/404" />;
  }

  const onFinish = async (values: Ability) => {
    const res = await request({
      url: "/abilities",
      method: "PUT",
      data: {
        action: values.action,
      },
    });
    if (res.error) {
      console.log(res);
    }
    return navigate("/abilities");
  };

  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  return (
    <div className="my-3">
      <Form
        onFinish={onFinish}
        title="Edit Ability"
        initialValues={{
          action: brand.action,
        }}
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
