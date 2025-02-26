import { request } from "../../util/request";
import { Role } from "../../types";
import { Button, Form, Input, UploadFile, FormProps } from "antd";
import MainPage from "../../layouts/MainPage";
import PageTitle from "../../components/PageTitle";
import { UploadChangeParam } from "antd/es/upload";
type UploadData = Omit<Role, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function CreateRolePage() {
  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();

    formData.append("name", values.name);
    if (values.description) {
      formData.append("description", values.description);
    }
    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    const res = await request<Role>({
      url: "/roles",
      method: "POST",
      data: formData,
    });
    if (res instanceof Error) {
      console.log(res);
      return;
    }
  };
  return (
    <MainPage>
      <div className="my-3">
        <PageTitle title="Create Role" />
        <Form
          onFinish={onFinish}
          name="Create Role"
          title="Create Role"
          labelAlign="right"
          labelWrap={true}
          labelCol={{ span: 5 }}
        >
          <div className="input-form">
            <Form.Item<Role>
              label="Name"
              name="name"
              rules={[{ required: true }]}
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<Role> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
            {/* <Form.Item<Brand> label="Status" name="status"></Form.Item> */}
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
    </MainPage>
  );
}
