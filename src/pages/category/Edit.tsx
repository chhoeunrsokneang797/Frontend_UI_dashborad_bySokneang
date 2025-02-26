import { Button, Form, Input, Select, Upload, FormProps } from "antd";
import { Category } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useSuspenseQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import MainPage from "../../layouts/MainPage";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { Navigate, useParams } from "react-router";
import { getAllCategory, getCategoryById } from "../../requests/category";
import { config } from "../../util/config";
type UploadData = Omit<Category, "image"> & { image?: UploadChangeParam<UploadFile> };
export default function EditCategoryPage() {
  const { id } = useParams();
  const categoryId = Number(id);

  const [category, categories] = useSuspenseQueries({
    queries: [
      {
        queryKey: ["categories", categoryId],
        queryFn: () => getCategoryById(categoryId),
      },
      {
        queryKey: ["categories"],
        queryFn: getAllCategory,
      },
    ],
  });
  const [fileList, setFileList] = useState<UploadFile[]>(defaultImage);

  if (!category.data) {
    return <Navigate to="/404" />;
  }

  function defaultImage() {
    if (category.data && category.data.image) {
      const uploadFile: UploadFile = {
        url: config.imagePath + category.data.image,
        uid: category.data.id.toString(),
        status: "done",
        name: category.data.image,
      };
      return [uploadFile];
    }
    return [];
  }

  const categoryOptions = categories.data
    .filter((c) => c.parentId === null && c.id != categoryId)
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
    if (values.image && values.image.file.status === "removed" && category.data?.image) {
      formData.append("imageRemove", category.data.image);
    }
    formData.append("_method", "PUT");
    const res = await request<Category>({
      url: "/categories/" + categoryId,
      method: "POST",
      data: formData,
    });
    if (res instanceof Error) {
      console.log(res);
      return;
    }
    console.log(res);
  };

  return (
    <MainPage loading={category.isPending || categories.isPending}>
      <div className="my-3">
        <PageTitle title="Edit Category" />
        <Form
          initialValues={{
            name: category.data.name,
            description: category.data.description,
            parentId: category.data.parentId,
          }}
          onFinish={onFinish}
          name="Create Category"
          title="Create Category"
          labelAlign="right"
          labelWrap={true}
          labelCol={{ span: 5 }}
        >
          <div className="input-form">
            <Form.Item<Category> label="Name" name="name" rules={[{ required: true }]}>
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
