import { request } from "../../util/request";
import { Brand } from "../../types";
import {
  Button,
  Form,
  Input,
  Upload,
  UploadFile,
  FormProps,
  Modal,
} from "antd";
import PageTitle from "../../components/PageTitle";
import { useState } from "react";
import { UploadChangeParam } from "antd/es/upload";
import UploadButton from "../../components/UploadButton";
import { useNavigate } from "react-router";
type UploadData = Omit<Brand, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};
export default function CreateBrandPage() {
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);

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

    const res = await request<Brand>({
      url: "/brands",
      method: "POST",
      data: formData,
    });
    if (res.error) {
      Modal.error({
        title: "Error",
        content: "Failed to create brand. Please try again later.",
      });
      return;
    }
    Modal.success({
      title: "Success",
      content: "Brand create successfully.",
    });
    navigate("/brands");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Brand" />
      <Form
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
          <Form.Item<Brand>
            label="code"
            name="code"
            rules={[{ required: true }]}
          >
            <Input placeholder="Code..." />
          </Form.Item>
          <Form.Item<Brand> label="Description" name="description">
            <Input placeholder="Description..." />
          </Form.Item>
          <Form.Item<Brand> label="From Country" name="fromCountry">
            <Input placeholder="From Country..." />
          </Form.Item>
          {/* <Form.Item<Brand> label="Status" name="status"></Form.Item> */}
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
