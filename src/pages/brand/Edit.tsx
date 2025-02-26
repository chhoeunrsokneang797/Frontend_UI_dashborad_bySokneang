import { MdOutlineDelete } from "react-icons/md";
import MainPage from "../../layouts/MainPage";
import { config } from "../../util/config";
import { Button, Image, Space, Table } from "antd";
import { CiEdit } from "react-icons/ci";
import { request } from "../../util/request";
import { Brand } from "../../types";
import { useSuspenseQuery } from "@tanstack/react-query";

export default function EditBrandPage() {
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

  interface FormValues {
    name: string;
    code: string;
    from_country: string;
    status: "active" | "inactive";
    image?: string;
  }
  const handleEdit = (id: number) => {
    console.log(id);
  };
  const onFinish = async (values: FormValues) => {
    try {
      await request({
        url: formRef.getFieldValue("id") ? `/brands/${id}` : "/brands",
        method: formRef.getFieldValue("id") ? "PUT" : "POST",
        data: values,
      });
      // Invalidate query to refresh table
    } catch (error) {
      console.error("Submission failed:", error);
    }
  };
  const handleCloseModal = (id: number) => {
    console.log(id);
  };
  const handleDelete = (id: number) => {
    console.log(id);
  };
  console.log(data[0]);
  return (
    <MainPage loading={isPending}>
      <div className="main-page-header">
        <Form layout="vertical" onFinish={onFinish} form={formRef}>
          {/* new  Role Name*/}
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
          >
            <Input placeholder="Brand Name" />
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
          >
            <Input placeholder="code" />
          </Form.Item>
          <Form.Item
            name={"from_country"}
            label="From Country"
            rules={[
              {
                required: true,
                message: "field from cuntry required!",
              },
            ]}
            {...validate.code}
          >
            <Input placeholder="From Country" />
          </Form.Item>
          {/* new Status */}
          <Form.Item name={"status"} label="Status" {...validate.status}>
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
          {/* upload image */}
          <Form.Item name={"image"} label="Image" {...validate.status}>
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
          <div style={{ textAlign: "right" }}>
            <Space>
              <Button onClick={handleCloseModal}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {formRef.getFieldValue("id") ? "Update" : "Save"}
              </Button>
            </Space>
          </div>
        </Form>

        {/*  */}
        <Table
          dataSource={data}
          className=""
          columns={[
            {
              key: "name",
              title: "Name",
              dataIndex: "name",
            },
            {
              key: "code",
              title: "code",
              dataIndex: "code",
            },
            {
              key: "description",
              title: "description",
              dataIndex: "description",
            },
            {
              key: "fromCountry",
              title: "From Country",
              dataIndex: "fromCountry",
            },
            {
              key: "image",
              title: "image",
              dataIndex: "image",
              render: (image: string | null) => {
                const src =
                  image == null
                    ? "/assets/images/no-image.jpg"
                    : config.imagePath + image;
                return <Image src={src} width={80} alt="" />;
              },
            },
            {
              key: "status",
              title: "Status",
              dataIndex: "status",
            },
            {
              key: "createdAt",
              title: "Created At",
              dataIndex: "createdAt",
            },

            {
              key: "action",
              title: "Action",
              align: "center",
              dataIndex: "id",
              render: (id: number) => (
                <Space>
                  <Button
                    type="primary"
                    onClick={() => handleEdit(id)}
                    style={{ backgroundColor: "#fff", marginLeft: "-30px" }}
                  >
                    <CiEdit
                      style={{
                        fontSize: "26px",
                        fontWeight: "700",
                        color: "#EF5618",
                      }}
                    />
                  </Button>
                  <Button
                    danger
                    type="primary"
                    onClick={() => handleDelete(id)}
                    style={{ backgroundColor: "#fff", marginLeft: "-10px" }}
                  >
                    <MdOutlineDelete
                      style={{
                        fontSize: "26px",
                        fontWeight: "700",
                        color: "#EF5618",
                        marginLeft: "-10px",
                      }}
                    />
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </div>
    </MainPage>
  );
}
