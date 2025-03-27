import { Button, Form, Input, message } from "antd";
import { Navigate, useLocation, useNavigate } from "react-router";
import { request } from "../../util/request";
type FormData = {
  otp: string
}
export default function ConfirmOtp() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { email } = state;
  if (!email) {
    return <Navigate to="/forget-password" />;
  }
  async function onFinish(values: FormData) {
    const { otp } = values
    const res = await request({
      url: "/auth/verify-otp",
      method: "POST",
      data: {
        email,
        otp
      }
    })
    if (res.error) {
      message.error("Invalid OTP code.")
      return;
    }
    navigate("/reset-password", {
      state: {
        email,
        otp
      }
    })
  }
  async function onResend() {
    const res = await request({
      url: "/auth/forgot-password",
      method: "POST",
      data: {
        email
      }
    })
    if (res.error) {
      message.error("Something went wrong try again later.");
      return;
    }
    message.success("OTP sent successfully.")
  }
  return <div className="m-auto w-96 bg-light rounded-lg text-2xl shadow-2xl font-sans font-medium p-4">
    <h1 className="text-center my-3 font-bold">Enter OTP code</h1>
    <Form
      name="confirm-otp"
      layout="vertical"
      onFinish={ onFinish }
    >
      <Form.Item<FormData>
        name="otp"
        label="OTP"
        rules={ [
          {
            required: true,
            min: 6,
          },
        ] }
      >
        <Input placeholder="Enter OTP" className="text-center" />
      </Form.Item>
      <Form.Item>
        <div className="space-x-2">
          <span>Didn't receive OTP ?</span>
          <Button htmlType="button" onClick={ onResend } variant="link">Resend</Button>
        </div>
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" className="w-full">
          Confirm
        </Button>
      </Form.Item>
    </Form>
  </div>
}