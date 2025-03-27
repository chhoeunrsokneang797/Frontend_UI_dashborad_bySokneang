import { useQuery } from "@tanstack/react-query";
import { Navigate, useNavigate, useParams } from "react-router";
import { getAbilityById } from "../../requests/ablity";
import { Form, Input, message, } from "antd";
import type { Ability, FormError } from "../../types";
import { request } from "../../util/request";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";

export default function EditAbilityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const abilityId = Number(id);
  const { data, isPending } = useQuery({
    queryKey: ["ability", id],
    queryFn: () => getAbilityById(abilityId),
  });

  const ablity = data?.data;
  if (isPending) {
    return <Loading />;
  }
  if (!ablity) {
    return <Navigate to="/404" />;
  }

  const onFinish = async (values: Ability) => {
    const res = await request({
      url: "/abilities/" + abilityId,
      method: "PUT",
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
    message.success("Ability updated successfully");
    navigate("/abilities");
  };

  return (
    <div className="my-3">
      <Form
        onFinish={ onFinish }
        title="Edit Ability"
        initialValues={ {
          action: ablity.action,
        } }
      >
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
