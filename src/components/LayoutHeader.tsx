import { DownOutlined, LockOutlined, LogoutOutlined } from "@ant-design/icons";
import { Dropdown, Form, Input, message, Modal, Space } from "antd";
import { Header } from "antd/es/layout/layout";
import { profileStore } from "../stores/profileStore";
import { useNavigate } from "react-router";
import { ItemType } from "antd/es/menu/interface";
import { useState } from "react";
import { request } from "../util/request";
import type { FormError } from "../types";
import DisplayErrorMessage from "./DisplayFormError";
type PasswordForm = {
  password: string;
  confirmPassword: string;
};
export default function LayoutHeader() {
  const { profile, logout } = profileStore();
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const dropDownItems: ItemType[] = [
    {
      key: "change-password",
      label: "Change Password",
      icon: <LockOutlined />,
      onClick: () => setShowModal(true),
    },
    {
      key: "logout",
      label: "Logout",
      icon: <LogoutOutlined />,
      danger: true,
      onClick: () => {
        logout();
        navigate("/login");
      },
    },
  ];
  async function handleOk() {
    const values: PasswordForm = form.getFieldsValue();
    const { password, confirmPassword } = values;
    if (password !== confirmPassword) {
      message.error("Confirm password is not match");
      return;
    }
    const res = await request({
      url: "/change-password",
      method: "PATCH",
      data: {
        password,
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
    message.success("Password changed successfully");
    logout();
    navigate("/login");
  }
  if (!profile) {
    return null;
  }
  return (
    <Header className="text-end">
      <div className="space-x-3 text-white">
        <Dropdown
          menu={ {
            items: dropDownItems,
          } }
        >
          <Space className="cursor-pointer">
            <div className="font-bold">{ profile.name }</div>
            <DownOutlined />
          </Space>
        </Dropdown>
      </div>
      <Modal centered title="Change Password" okText="Submit" open={ showModal } onOk={ handleOk } onCancel={ () => setShowModal(false) }>
        <Form layout="vertical" form={ form } labelAlign="right" name="Change-Password" title="Change Password">
          <Form.Item<PasswordForm> label="Password" name="password" rules={ [{ required: true, min: 6 }] }>
            <Input.Password placeholder="New Password..." />
          </Form.Item>
          <Form.Item<PasswordForm> label="Comfirm Password" name="confirmPassword" rules={ [{ required: true, min: 6 }] }>
            <Input.Password placeholder="Confirm Password..." />
          </Form.Item>
        </Form>
      </Modal>
    </Header>
  );
}
