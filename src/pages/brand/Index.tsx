import { useQuery } from "@tanstack/react-query";
import { Button, Space, Table, Image, Spin, TableProps, Modal } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllBrand } from "../../requests/brand";
import { Brand } from "../../types";
import { defaultImage } from "../../constants";
import { request } from "../../util/request";
import { profileStore } from "../../stores/profileStore";

export default function BrandPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["brand"],
    queryFn: getAllBrand,
  });
  const abilities = profile?.abilities || [];

  const handleDelete = (id: number) => {
    Modal.confirm({
      centered: true,
      okType: "danger",
      title: "Are you sure you want to delete this brand?",
      onOk: async () => {
        const res = await request<Brand>({
          url: `/brands/${id}`,
          method: "DELETE",
        });
        if (res.error) {
          Modal.error({
            title: "Error",
            content: "Failed to delete brand. Please try again later.",
          });
          return;
        }
        Modal.success({
          title: "Success",
          content: "Brand deleted successfully.",
        });

        refetch();
      },
    });
  };

  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  const columns: TableProps<Brand>["columns"] = [
    {
      key: "name",
      title: "Name",
      dataIndex: "name",
    },
    {
      key: "code",
      title: "Code",
      dataIndex: "code",
    },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "fromCountry",
      title: "From Country",
      dataIndex: "fromCountry",
      align: "center",
    },
    {
      key: "image",
      title: "Image",
      dataIndex: "image",
      align: "center",
      render: (image: string | null) => (
        <Image src={image ?? defaultImage} width={80} alt="Brand Image" />
      ),
    },
    {
      key: "statusText",
      title: "Status",
      dataIndex: "statusText",
      align: "center",
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          {abilities.includes("brand:update") && (
            <Button
              variant="outlined"
              onClick={() => navigate("/brands/edit/" + id)}
            >
              <EditOutlined />
            </Button>
          )}
          {abilities.includes("brand:delete") && (
            <Button danger variant="outlined" onClick={() => handleDelete(id)}>
              <DeleteOutlined />
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="main-page-header">
      <Table dataSource={data?.data} columns={columns} />
    </div>
  );
}
