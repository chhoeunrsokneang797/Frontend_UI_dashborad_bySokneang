import { useQuery } from "@tanstack/react-query";
import { Button, Space, Table, Image, Spin, TableProps } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllBrand } from "../../requests/brand";
import { Brand } from "../../types";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import { confirmDelete } from "../../util";

export default function BrandPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["brand"],
    queryFn: getAllBrand,
  });
  const abilities = profile?.abilities || [];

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
      render: (image: string | null) => <Image src={image ?? defaultImage} width={80} alt="Brand Image" />,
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
            <Button variant="outlined" onClick={() => navigate("/brands/edit/" + id)}>
              <EditOutlined />
            </Button>
          )}
          {abilities.includes("brand:delete") && (
            <Button danger variant="outlined" onClick={() => confirmDelete({ url: `/brands/${id}`, onClose: refetch })}>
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
