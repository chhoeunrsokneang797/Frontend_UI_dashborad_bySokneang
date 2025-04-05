import { Button, Form, Input, message } from "antd";
import { useLocation, useNavigate } from "react-router";
import { request } from "../../util/request";
import { useEffect, useState } from "react";
import { FormError } from "../../types";
import DisplayErrorMessage from "../../components/DisplayFormError";

type FormData = {
  otp: string
}

export default function ConfirmOtp() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { email } = state;
  const [countdown, setCountdown] = useState<number>(60); // 60 seconds = 1 minute
  const [isResendDisabled, setIsResendDisabled] = useState<boolean>(true);

  useEffect(() => {
    if (!email) {
      navigate("/forget-password");
    }

    let timer: number;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prevCountdown) => prevCountdown - 1);
      }, 1000);
    } else {
      setIsResendDisabled(false);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [email, navigate, countdown]);

  // Start countdown function
  const startCountdown = () => {
    setCountdown(60);
    setIsResendDisabled(true);
  };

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
      const error = res.error.response?.data as FormError
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("OTP sent successfully.");
    startCountdown(); // Reset countdown after successful resend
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
          <Button
            htmlType="button"
            onClick={ onResend }
            variant="link"
            disabled={ isResendDisabled }
          >
            { isResendDisabled ? `Resend (${countdown}s)` : 'Resend' }
          </Button>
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
