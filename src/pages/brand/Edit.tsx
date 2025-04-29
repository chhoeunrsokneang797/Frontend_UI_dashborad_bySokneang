import { Form, Input, Upload, FormProps, Select, message } from "antd";
import type { Brand, FormError } from "../../types";
import PageTitle from "../../components/PageTitle";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useRef, useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { Navigate, useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useQuery } from "@tanstack/react-query";
import { getBrandById } from "../../requests/brand";
import { getOptionFromEnum } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
type UploadData = Omit<Brand, "image"> & {
  image?: UploadChangeParam<UploadFile>;
  removedImage: string;
};

export default function EditBrandPage() {
  const { id } = useParams();
  const brandId = Number(id);
  const [form] = Form.useForm<UploadData>();
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const oldImage = useRef("");

  const { data, isPending } = useQuery({
    queryKey: ["brands", id],
    queryFn: () => getBrandById(brandId),
  });
  const brand = data?.data;

  useEffect(() => {
    if (!brand) return;
    if (brand.image) {
      const uploadFile: UploadFile = {
        url: brand.image,
        uid: brand.image,
        status: "done",
        name: brand.image,
      };
      oldImage.current = brand.image;
      setFileList([uploadFile]);
    }
    form.setFieldsValue({
      ...brand,
      image: undefined
    })

  }, [brand, form]);

  if (isPending) {
    return <Loading />;
  }
  if (!brand) {
    return <Navigate to="/404" />;
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("description", values.description ?? "");
    formData.append("status", values.status.toString());
    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    if (values.removedImage) {
      formData.append("removedImage", values.removedImage);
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
        content: <DisplayErrorMessage error={ error } />,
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
      <div className="form-layout">
        <Form
          onFinish={ onFinish }
          name="Create Brand"
          title="Create Brand"
          layout="vertical"
          labelAlign="right"
          labelWrap={ true }
          form={ form }
        >
          <div className="form-layout-form">
            <Form.Item<UploadData>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<UploadData> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>

            <Form.Item<UploadData> label="Status" name="status">
              <Select
                options={ getOptionFromEnum(ActiveStatus) }
                placeholder="Select..."
              />
            </Form.Item>
          </div>
          <Form.Item<UploadData> label="Image" name="image">
            <Upload
              onChange={ (info) => {
                form.setFieldValue('removedImage', oldImage.current)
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
          <Form.Item<UploadData> name="removedImage" valuePropName="value">
            <Input type="hidden" />
          </Form.Item>
          <Form.Item label={ null }>
            <SubmitButtonGroup onCancel={ () => navigate("/brands") } />
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
