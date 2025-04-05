import { Button, Form, Input, message } from "antd";
import { request } from "../../util/request";
import { useState } from "react";
import { useNavigate } from "react-router";
import { FormError } from "../../types";
import DisplayErrorMessage from "../../components/DisplayFormError";
type FormData = {
  email: string;
};
export default function ForgetPassword() {
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  async function onFinish(values: FormData) {
    const email = values.email;
    setProcessing(true);
    const res = await request({
      url: "/auth/forgot-password",
      method: "POST",
      data: {
        email,
      }
    })
    setProcessing(false);
    if (res.error) {
      const error = res.error.response?.data as FormError
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("OPT sent to your email.");
    navigate("/confirm-otp", {
      state: {
        email
      }
    });

  }
  return <div className="m-auto w-96 bg-light rounded-lg text-2xl shadow-2xl font-sans font-medium p-4">
    <h1 className="text-center my-3 font-bold">Forget Password</h1>
    <Form
      name="forget-password"
      layout="vertical"
      onFinish={ onFinish }
    >
      <Form.Item<FormData>
        name="email"
        label="Please input your email"
        rules={ [{
          required: true,
          type: "email"
        },
        ] }
      >
        <Input placeholder="Email" />
      </Form.Item>

      <Form.Item className="text-center">
        <a href="/login" className="text-center">Back to login</a>
      </Form.Item>

      <Form.Item>
        <Button disabled={ processing } block type="primary" htmlType="submit">
          Submit
        </Button>
      </Form.Item>
    </Form>
  </div>
}