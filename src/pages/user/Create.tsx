import { request } from "../../util/request";
import { User } from "../../types";
import {
  Button,
  Form,
  Input,
  Upload,
  UploadFile,
  FormProps,
  Select,
  Spin,
  Modal,
} from "antd";
import PageTitle from "../../components/PageTitle";
import { useState } from "react";
import { UploadChangeParam } from "antd/es/upload";
import { useQuery } from "@tanstack/react-query";
import { getAllRole } from "../../requests/role";
import UploadButton from "../../components/UploadButton";
import { useNavigate } from "react-router";
type UploadData = Omit<User, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function CreateUserPage() {
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const { data, isPending } = useQuery({
    queryKey: ["roles"],
    queryFn: getAllRole,
  });
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const roles = data?.data ?? [];
  const roleOptions = roles.map((role) => ({
    label: role.name,
    value: role.id,
  }));

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();

    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("password", values.password);
    formData.append("roleId", values.roleId.toString());

    if (values.address) {
      formData.append("address", values.address);
    }
    if (values.phone) {
      formData.append("phone", values.phone);
    }

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }

    const res = await request<User>({
      url: "/users",
      method: "POST",
      data: formData,
    });
    if (res.error) {
      Modal.error({
        title: "Error",
        content: "Failed to create purchase. Please try again later.",
      });
      return;
    }
    Modal.success({
      title: "Success",
      content: "Purchase create successfully.",
    });
    navigate("/users");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create User" />
      <Form
        onFinish={onFinish}
        name="Create User"
        title="Create User"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
      >
        <div className="input-form">
          <Form.Item<User>
            label="Name"
            name="name"
            rules={[{ required: true }]}
          >
            <Input placeholder="Name..." />
          </Form.Item>
          <Form.Item<User>
            label="email"
            name="email"
            rules={[{ required: true }]}
          >
            <Input placeholder="Email..." />
          </Form.Item>
          <Form.Item<User>
            label="password"
            name="password"
            rules={[{ required: true }]}
          >
            <Input placeholder="Password..." />
          </Form.Item>
          <Form.Item<User>
            name="roleId"
            label="Role"
            rules={[{ required: true }]}
          >
            <Select options={roleOptions} placeholder="Select Role" />
          </Form.Item>
          <Form.Item<User> label="address" name="address">
            <Input placeholder="Address..." />
          </Form.Item>
          <Form.Item<User> label="phone" name="phone">
            <Input placeholder="Phone..." />
          </Form.Item>
          {/* <Form.Item<Brand> label="Status" name="status"></Form.Item> */}
          <Form.Item<User> label="Image" name="image">
            <Upload
              onChange={(info) => {
                const fileList = info.fileList;
                setFileList(fileList);
              }}
              className="cursor-pointer"
              listType="picture-circle"
              fileList={fileList}
              maxCount={1}
            >
              <UploadButton loading={false} />
            </Upload>
          </Form.Item>
        </div>
        <Form.Item label={null}>
          <div className="space-x-3 text-center">
            <Button htmlType="button" type="primary" danger>
              Cancel
            </Button>
            <Button htmlType="submit" type="primary">
              Submit
            </Button>
          </div>
        </Form.Item>
      </Form>
    </div>
  );
}
