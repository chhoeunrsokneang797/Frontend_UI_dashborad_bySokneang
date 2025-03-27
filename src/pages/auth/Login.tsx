import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Checkbox, Form, Input, Flex, message } from "antd";
import { request } from "../../util/request";
import type { FormError, User } from "../../types";
import { profileStore } from "../../stores/profileStore";
import { useNavigate } from "react-router";
import DisplayErrorMessage from "../../components/DisplayFormError";
type FormData = {
  email: string;
  password: string;
  remember: boolean;
};
type ResponseType = {
  accessToken: string;
  user: User;
  abilities: string[];
  isOutsider: boolean;
};
export default function Login() {
  const { setProfile } = profileStore();
  const navigate = useNavigate();
  const onFinish = async (values: FormData) => {
    const data = {
      email: values.email,
      password: values.password,
    };
    const res = await request<ResponseType>({
      url: "/login",
      method: "POST",
      data,
    });
    if (res.error) {
      const error = res.error.response?.data as FormError
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    if (res.data) {
      if (res.data.isOutsider) {
        message.error("You're not allow to login.");
        return;
      }
      message.success("Login successful");
      setProfile({
        ...res.data.user,
        accessToken: res.data.accessToken,
        abilities: res.data.abilities || [],
      });
      navigate("/");
    }
  };
  return (
    <div className="m-auto h-96  w-96 bg-light rounded-lg text-2xl shadow-2xl font-sans font-medium p-4">
      <h1 className="text-center my-3 font-bold">Login</h1>
      <Form
        name="login"
        initialValues={ {
          remember: true,
        } }
        onFinish={ onFinish }
      >
        <Form.Item<FormData>
          name="email"
          rules={ [{ required: true }] }
        >
          <Input prefix={ <UserOutlined /> } placeholder="Email" />
        </Form.Item>
        <Form.Item<FormData>
          name="password"
          rules={ [{ required: true }] }
        >
          <Input
            prefix={ <LockOutlined /> }
            type="password"
            placeholder="Password"
          />
        </Form.Item>
        <Form.Item>
          <Flex justify="space-between" align="center">
            <Form.Item<FormData>
              name="remember"
              valuePropName="checked"
              noStyle
            >
              <Checkbox>Remember me</Checkbox>
            </Form.Item>
          </Flex>
        </Form.Item>

        <Form.Item>
          <a href="/forget-password" className="text-center">Forget Password.</a>
        </Form.Item>

        <Form.Item>
          <Button block type="primary" htmlType="submit">
            Log in
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
