import { Button, Form, Input, message } from "antd";
import { useNavigate, useSearchParams } from "react-router";
import { request } from "../../util/request";
type FormData = {
  password: string
  confirmPassword: string;
}
export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const navigate = useNavigate();
  async function onFinish(values: FormData) {
    const { password, confirmPassword } = values
    if (password !== confirmPassword) {
      message.error("password doesn't match.");
      return;
    }
    const res = await request({
      url: "/api/auth/reset-password",
      method: "POST",
      data: {
        password,
        token,
        email,
      }
    })
    if (res.error) {
      message.error("Something went wrong try again later.");
      return;
    }
    message.success("password reset successful.")
    navigate("/login");
  }
  return <div className="m-auto w-96 bg-light rounded-lg text-2xl shadow-2xl font-sans font-medium p-4">
    <h1 className="text-center my-3 font-bold">New Password</h1>
    <Form
      name="forget-password"
      layout="vertical"
      onFinish={ onFinish }
    >
      <Form.Item<FormData>
        name="password"
        label="New password"
        rules={ [
          {
            required: true,
            min: 6,
          },
        ] }
      >
        <Input.Password placeholder="Password" />
      </Form.Item>
      <Form.Item<FormData>
        name="confirmPassword"
        label="Confirm password"
        rules={ [
          {
            required: true,
            min: 6
          },
        ] }
      >
        <Input.Password placeholder="Password" />
      </Form.Item>
      <Form.Item>
        <Button block type="primary" htmlType="submit">
          Submit
        </Button>
      </Form.Item>
    </Form>
  </div>;
}