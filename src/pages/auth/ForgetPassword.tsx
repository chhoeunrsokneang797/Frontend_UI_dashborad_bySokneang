import { Button, Form, Input, message } from "antd";
import { request } from "../../util/request";
import { useState } from "react";
type FormData = {
  email: string;
};
export default function ForgetPassword() {
  const [emailSend, setEmailSend] = useState(false);
  const [processing, setProcessing] = useState(false);
  async function onFinish(values: FormData) {
    const email = values.email;
    const baseUrl = import.meta.env.VITE_APP_URL || window.origin;
    setEmailSend(true);
    setProcessing(true);
    const res = await request({
      url: "/auth/forgot-password",
      method: "POST",
      data: {
        email,
        redirectUrl: baseUrl + "/reset-password",
      }
    })
    setProcessing(false);
    if (res.error) {
      let errorMessage = "Something went wrong try again later.";
      if (res.error.response?.data) {
        errorMessage = "Email not found.";
      }
      message.error(errorMessage);
      setEmailSend(false);
      return;
    }
    message.success("Reset password link have been sent to your email.");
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
        hidden={ emailSend && !processing }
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
        { emailSend && !processing ? (
          <div>
            <div>Reset password Link have been sent to your email.</div>
            <div>
              <span>Didn't recieved email</span>
              <Button disabled={ processing } htmlType="submit" type="link">Resend</Button>
            </div>
          </div>
        ) : <Button disabled={ processing } block type="primary" htmlType="submit">
          Submit
        </Button> }
      </Form.Item>
    </Form>
  </div>
}