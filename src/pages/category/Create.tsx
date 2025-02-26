import { Button, Form, Input, Select, Upload, FormProps } from "antd";
import { Category } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useSuspenseQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import MainPage from "../../layouts/MainPage";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
type UploadData = Omit<Category, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};
export default function CreateCategoryPage() {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await request<Category[]>({ url: "/categories" });
      if (res instanceof Error) {
        console.log(res);
        return [];
      }
      return res;
    },
  });
  const categoryOptions = data
    .filter((c) => c.parentId === null)
    .map((c) => ({ label: c.name, value: c.id }));
  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();

    formData.append("name", values.name);
    if (values.parentId) {
      formData.append("parentId", values.parentId.toString());
    }
    if (values.description) {
      formData.append("description", values.description);
    }
    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }

    const res = await request<Category>({
      url: "/categories",
      method: "POST",
      data: formData,
    });
    if (res instanceof Error) {
      console.log(res);
      return;
    }
  };

  return (
    <MainPage loading={isPending}>
      <div className="my-3">
        <PageTitle title="Create Category" />
        <Form
          onFinish={onFinish}
          name="Create Category"
          title="Create Category"
          labelAlign="right"
          labelWrap={true}
          labelCol={{ span: 5 }}
        >
          <div className="input-form">
            <Form.Item<Category>
              label="Name"
              name="name"
              rules={[{ required: true }]}
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<Category> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
            <Form.Item<Category> label="Main Category" name="parentId">
              <Select options={categoryOptions} />
            </Form.Item>
            <Form.Item<Category> label="Image" name="image">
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
    </MainPage>
  );
}
