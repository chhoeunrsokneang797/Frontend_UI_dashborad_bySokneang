import { Form, Input, Upload, FormProps, Select, message } from "antd";
import type { FormError, User } from "../../types";
import PageTitle from "../../components/PageTitle";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { Navigate, useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useQueries } from "@tanstack/react-query";
import { getUserById } from "../../requests/user";
import { getAllRole } from "../../requests/role";
import DisplayErrorMessage from "../../components/DisplayFormError";
import { ActiveStatus } from "../../enums/activeStatus";
import Loading from "../../components/Loading";

type UploadData = Omit<User, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};
export default function EditUserPage() {
  const { id } = useParams();
  const userId = Number(id);
  const navigate = useNavigate();

  const [userQuery, roleQuery] = useQueries({
    queries: [
      {
        queryKey: ["users", id],
        queryFn: () => getUserById(userId),
      },
      {
        queryKey: ["roles"],
        queryFn: getAllRole,
      },
    ],
  });
  const user = userQuery.data?.data;
  const roles = roleQuery.data?.data ?? [];

  useEffect(() => {
    if (user && user.image) {
      const uploadFile: UploadFile = {
        url: user.image,
        uid: user.image,
        status: "done",
        name: user.image,
      };
      setFileList([uploadFile]);
    }
  }, [user]);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  if (userQuery.isPending || roleQuery.isPending) {
    return <Loading />;
  }
  if (!user) {
    return <Navigate to="/404" />;
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("password", values.password);
    formData.append("roleId", values.roleId.toString());
    formData.append("address", values.address || "");
    formData.append("phone", values.phone || "");

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    formData.append("_method", "PUT");
    const res = await request<User>({
      url: "/users/" + userId,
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
    message.success("User updated successfully");
    navigate("/users");
  };

  const roleOptions = roles
    .filter((r) => r.status == ActiveStatus.Active)
    .map((r) => ({
      label: r.name,
      value: r.id,
    }));

  return (
    <div className="my-3">
      <PageTitle title="Edit User" />
      <div className="form-layout">
        <Form
          initialValues={ {
            name: user.name,
            email: user.email,
            roleId: user.roleId,
            address: user.address,
            phone: user.phone,
            image: undefined,
          } }
          onFinish={ onFinish }
          name="Create User"
          title="Create User"
          labelAlign="right"
          labelWrap={ true }
          layout="vertical"
        >
          <div className="form-layout-form">
            <Form.Item<User>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<User> label="Email" name="email">
              <Input placeholder="Email..." />
            </Form.Item>
            <Form.Item<User> label="Address" name="address">
              <Input placeholder="Address..." />
            </Form.Item>
            <Form.Item<User> label="Phone" name="phone">
              <Input placeholder="Phone..." />
            </Form.Item>
            <Form.Item<User>
              label="Password"
              name="password"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Password..." />
            </Form.Item>
            <Form.Item<User> label="Role" name="roleId">
              <Select placeholder="Select role..." options={ roleOptions } />
            </Form.Item>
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
            <SubmitButtonGroup onCancel={ () => navigate("/users") } />
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
