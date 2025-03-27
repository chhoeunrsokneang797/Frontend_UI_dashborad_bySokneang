import { request } from "../../util/request";
import type { FormError, User } from "../../types";
import {
  Button,
  Form,
  Input,
  Upload,
  UploadFile,
  FormProps,
  Select,
  message,
} from "antd";
import PageTitle from "../../components/PageTitle";
import { useState } from "react";
import { UploadChangeParam } from "antd/es/upload";
import { useQuery } from "@tanstack/react-query";
import { getAllRole } from "../../requests/role";
import UploadButton from "../../components/UploadButton";
import { useNavigate } from "react-router";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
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
    return <Loading />;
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
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("User created successfully");
    navigate("/users");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create User" />
      <div className=" bg-white  p-6 rounded-lg md:max-w-2xl md:max-h-2xl  lg:max-w-3xl mx-auto">
        <Form
          onFinish={ onFinish }
          name="Create User"
          title="Create User"
          layout="vertical"
          labelAlign="right"
          labelWrap={ true }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <Form.Item<User>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<User>
              label="Email"
              name="email"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Email..." />
            </Form.Item>
            <Form.Item<User>
              label="Password"
              name="password"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Password..." />
            </Form.Item>
            <Form.Item<User>
              name="roleId"
              label="Role"
              rules={ [{ required: true }] }
            >
              <Select options={ roleOptions } placeholder="Select Role" />
            </Form.Item>
            <Form.Item<User> label="Address" name="address">
              <Input placeholder="Address..." />
            </Form.Item>
            <Form.Item<User> label="Phone" name="phone">
              <Input placeholder="Phone..." />
            </Form.Item>
            {/* <Form.Item<Brand> label="Status" name="status"></Form.Item> */ }
            <Form.Item<User> label="Image" name="image">
              <Upload
                onChange={ (info) => {
                  const fileList = info.fileList;
                  setFileList(fileList);
                } }
                className="cursor-pointer"
                listType="picture-circle"
                fileList={ fileList }
                maxCount={ 1 }
              >
                <UploadButton loading={ false } />
              </Upload>
            </Form.Item>
          </div>
          <Form.Item label={ null }>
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
    </div>
  );
}
