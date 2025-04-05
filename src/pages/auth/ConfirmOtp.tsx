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
  const [countdown, setCountdown] = useState<number>(60); // 60 seconds = 1 minute
  const [isResendDisabled, setIsResendDisabled] = useState<boolean>(true);
  const [otp, setOtp] = useState<string>("");
  useEffect(() => {
    if (!state || !state.email) {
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
  }, [state, navigate, countdown]);

  // Start countdown function
  const startCountdown = () => {
    setCountdown(60);
    setIsResendDisabled(true);
  };

  async function onFinish() {
    if (!otp || otp.length !== 6) {
      return;
    }
    const res = await request({
      url: "/auth/verify-otp",
      method: "POST",
      data: {
        email: state.email,
        otp
      }
    })
    if (res.error) {
      message.error("Invalid OTP code.")
      return;
    }
    navigate("/reset-password", {
      state: {
        email: state.email,
        otp
      }
    })
  }



  async function onResend() {
    const res = await request({
      url: "/auth/forgot-password",
      method: "POST",
      data: {
        email: state.email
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
    <h4 className="text-center my-3 font-bold">Enter code sent to your email</h4>
    <Form
      name="confirm-otp"
      layout="vertical"
      onFinish={ onFinish }
    >
      <Form.Item<FormData>
        name="otp"
        label={ null }
        className="text-center"
      >
        <Input.OTP length={ 6 } status={ otp && otp.length !== 6 ? "error" : undefined } onInput={ (e) => {
          setOtp(e.join(""));
        } } />
      </Form.Item>
      <Form.Item>
        <div className="space-x-2">
          <span>Didn't receive Code ?</span>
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
        <Button disabled={ !otp || otp.length !== 6 } type="primary" htmlType="submit" className="w-full">
          Confirm
        </Button>
      </Form.Item>
    </Form>
  </div>
}
