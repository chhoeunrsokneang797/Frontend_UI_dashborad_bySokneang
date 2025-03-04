import { useQuery } from "@tanstack/react-query";
import { Button, Space, Table, Image, Spin, TableProps } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllBrand } from "../../requests/brand";
import { Brand } from "../../types";
import { defaultImage } from "../../constants";
export default function BrandPage() {
  const navigate = useNavigate();
  const { data, isPending } = useQuery({
    queryKey: ["brand"],
    queryFn: getAllBrand,
  });
  console.log(data);

  const handleDelete = (id: number) => {
    console.log(id);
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
      title: "image",
      dataIndex: "image",
      align: "center",
      render: (image: string | null) => <Image src={image ?? defaultImage} width={80} alt="" />,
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
          <Button variant="outlined" onClick={() => navigate("/brands/edit/" + id)}>
            <EditOutlined />
          </Button>
          <Button danger variant="outlined" onClick={() => handleDelete(id)}>
            <DeleteOutlined />
          </Button>
        </Space>
      ),
    },
  ];
  return (
    <div className="main-page-header">
      <Table dataSource={data?.data} className="" columns={columns} />
    </div>
  );
}
