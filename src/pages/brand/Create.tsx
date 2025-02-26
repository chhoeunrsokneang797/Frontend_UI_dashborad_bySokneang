import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Brand } from "../../types";

import { Button, Form, Input, Select, Space, Upload } from "antd";
import UploadButton from "../button/UploadButton";
import MainPage from "../../layouts/MainPage";
export default function CreateBrandPage() {
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["brand"],
    queryFn: async () => {
      const res = await request<Brand[]>({
        url: "/brands",
      });
      if (res instanceof Error) {
        throw new Error("Failed to fetch brands");
      }
      return res;
    },
  });

  if (isPending) {
    return <div>Loading...</div>;
  }

  return (
    <MainPage>
      <div>
        {data?.map((brand) => (
          <div key={brand.id}>{brand.name}</div>
        ))}
        <Form
          layout="vertical"
          onFinish={onFinish}
          form={formRef}
          className="m-auto h-6/6 w-4/5 bg-light   rounded-lg text-2xl  shadow-2xl font-sans font-medium"
        >
          {/* new  Role Name*/}
          <Space className="items-center flex w-4/5 ml-20 mt-1 pt-2  text-2xl">
            <Form.Item
              name={"name"}
              label="Brand Name"
              {...validate.name}
              rules={[
                {
                  required: true,
                  message: "Field name required!",
                },
              ]}
              className="w-72 font-sans text-2xl"
            >
              <Input placeholder="Brand Name" className="h-9" />
            </Form.Item>
            <Form.Item
              name={"code"}
              label="code"
              {...validate.code}
              rules={[
                {
                  required: true,
                  message: "Field name required!",
                },
              ]}
              className="w-72 ml-4 font-sans text-2xl"
            >
              <Input placeholder="code" className="w-72 ml-4" />
            </Form.Item>
          </Space>
          <Space className="items-center flex  ml-28 -mt-3 pt-2">
            <Form.Item
              name={"from_country"}
              label="From Country"
              className="w-72 -ml-2 font-sans "
              rules={[
                {
                  required: true,
                  message: "field from cuntry required!",
                },
              ]}
              {...validate.code}
            >
              <Input placeholder="From Country" className="w-72 -ml-6" />
            </Form.Item>
            {/* new Status */}
            <Form.Item
              name={"status"}
              label="Status"
              {...validate.status}
              className="w-72 ml-2 font-sans text-2xl"
            >
              <Select
                placeholder="Select Status"
                options={[
                  {
                    label: "Active",
                    value: "active",
                  },
                  {
                    label: "In Active",
                    value: "inactive",
                  },
                ]}
              />
            </Form.Item>
          </Space>
          {/* upload image */}
          <Form.Item
            name={"image"}
            label="Image"
            {...validate.status}
            className="ml-20"
          >
            <Upload
              customRequest={(e) => {
                e.onSuccess();
              }}
              maxCount={1}
              listType="picture-card"
              fileList={fileList}
              onChange={({ fileList }) => {
                setFileList(fileList);
              }}
            >
              <UploadButton />
            </Upload>
          </Form.Item>
          {/* save and coles */}
          <div className="ml-96 pb-9 -mt-10 ">
            <Space className="ml-28 ">
              <Button onClick={handleCloseModal} className="w-24">
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                className="w-24 bg-orden"
              >
                {formRef.getFieldValue("id") ? "Update" : "Save"}
              </Button>
            </Space>
          </div>
        </Form>
      </div>
    </MainPage>
  );
}
