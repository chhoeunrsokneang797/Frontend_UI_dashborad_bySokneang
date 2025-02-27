import { Form, Input, Upload, FormProps } from "antd";
import { Brand } from "../../types";
import PageTitle from "../../components/PageTitle";
// import { useSuspenseQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import MainPage from "../../layouts/MainPage";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { Navigate, useNavigate, useParams } from "react-router";
import { config } from "../../util/config";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getBrandById } from "../../requests/brand";
type UploadData = Omit<Brand, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function EditBrandPage() {
  const { id } = useParams();
  const brandId = Number(id);
  const navigate = useNavigate();

  const { data, isPending } = useSuspenseQuery({
    queryKey: ["brands", id],
    queryFn: () => getBrandById(brandId),
  });

  const [fileList, setFileList] = useState<UploadFile[]>(defaultImage);

  if (!data) {
    return <Navigate to="/404" />;
  }

  function defaultImage() {
    if (data && data.image) {
      const uploadFile: UploadFile = {
        url: config.imagePath + data.image,
        uid: data.image,
        status: "done",
        name: data.image,
      };
      return [uploadFile];
    }
    return [];
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    if (values.code) {
      formData.append("code", values.code);
    }
    if (values.description) {
      formData.append("description", values.description);
    }
    if (values.fromCountry) {
      formData.append("fromCountry", values.fromCountry.toString());
    }

    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }

    formData.append("_method", "PUT");
    const res = await request<Brand>({
      url: "/brands/" + brandId,
      method: "POST",
      data: formData,
    });
    if (res instanceof Error) {
      console.log(res);
      return;
    }

    navigate("/brands");
  };

  return (
    <MainPage loading={isPending}>
      <div className="my-3">
        <PageTitle title="Edit Category" />
        <Form
          initialValues={{
            name: data.name,
            description: data.description,
            code: data.code,
            fromCountry: data.fromCountry,
          }}
          onFinish={onFinish}
          name="Create Brand"
          title="Create Brand"
          labelAlign="right"
          labelWrap={true}
          labelCol={{ span: 5 }}
        >
          <div className="input-form">
            <Form.Item<Brand>
              label="Name"
              name="name"
              rules={[{ required: true }]}
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<Brand> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>

            <Form.Item<Brand>
              label="Code"
              name="code"
              rules={[{ required: true }]}
            >
              <Input placeholder="Code..." />
            </Form.Item>
            <Form.Item<Brand> label="fromCountry" name="fromCountry">
              <Input placeholder="fromCountry..." />
            </Form.Item>
            <Form.Item<Brand> label="Image" name="image">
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
            <SubmitButtonGroup onCancel={() => navigate("/brands")} />
          </Form.Item>
        </Form>
      </div>
    </MainPage>
  );
}
