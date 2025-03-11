import { Form, Input, Upload, FormProps, Spin, Select, message } from "antd";
import { Brand, FormError } from "../../types";
import PageTitle from "../../components/PageTitle";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { Navigate, useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useQuery } from "@tanstack/react-query";
import { getBrandById } from "../../requests/brand";
import { getOptionFromEnum } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import DisplayErrorMessage from "../../components/DisplayFormError";
type UploadData = Omit<Brand, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function EditBrandPage() {
  const { id } = useParams();
  const brandId = Number(id);
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const { data, isPending } = useQuery({
    queryKey: ["brands", id],
    queryFn: () => getBrandById(brandId),
  });
  const brand = data?.data;

  useEffect(() => {
    if (brand && brand.image) {
      const uploadFile: UploadFile = {
        url: brand.image,
        uid: brand.image,
        status: "done",
        name: brand.image,
      };
      setFileList([uploadFile]);
    }
  }, [brand]);

  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  if (!brand) {
    return <Navigate to="/404" />;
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
    if (values.status !== undefined) {
      formData.append("status", values.status.toString());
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
    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={error} />,
        duration: 5,
      });
      return;
    }
    message.success("Brand updated successfully");
    navigate("/brands");
  };

  return (
    <div className="my-3">
      <PageTitle title="Edit Category" />
      <Form
        initialValues={{
          name: brand.name,
          description: brand.description,
          code: brand.code,
          fromCountry: brand.fromCountry,
          status: brand.status,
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
          <Form.Item<Brand> label="Status" name="status">
            <Select
              options={getOptionFromEnum(ActiveStatus)}
              placeholder="Select..."
            />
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
  );
}
