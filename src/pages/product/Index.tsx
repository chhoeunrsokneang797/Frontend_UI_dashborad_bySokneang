import { useQuery } from "@tanstack/react-query";
import { Brand, Category, Product } from "../../types";
import { Space, Table, Image, Spin, TableProps } from "antd";
import { getAllProduct } from "../../requests/product";
import { useNavigate } from "react-router";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import DeleteButton from "../../components/DeleteButton";
import EditButton from "../../components/EditButton";

export default function ProductPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["product"],
    queryFn: () => getAllProduct({ withCategory: true, withBrand: true }),
  });
  const abilities = profile?.abilities || [];

  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const columns: TableProps<Product>["columns"] = [
    {
      key: "name",
      title: "Product Name",
      dataIndex: "name",
    },
    {
      key: "brand",
      title: "Brand",
      dataIndex: "brand",
      render: (brand: Brand) => brand?.name,
    },
    {
      key: "category",
      title: "Category",
      dataIndex: "category",
      render: (category: Category) => category?.name,
    },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "purchasePrice",
      title: "Purchase Price",
      dataIndex: "purchasePrice",
    },
    {
      key: "salePrice",
      title: "Sale Price",
      dataIndex: "salePrice",
    },
    {
      key: "image",
      title: "Image",
      dataIndex: "image",
      render: (image: string | null) => <Image src={image ?? defaultImage} width={80} alt="" />,
    },
    {
      key: "statusText",
      title: "Status",
      dataIndex: "statusText",
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
      align: "center",
    },

    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          {abilities.includes("product:update") && <EditButton onClick={() => navigate(`/products/edit/${id}`)} />}
          {abilities.includes("product:delete") && <DeleteButton url={`/products/${id}`} onDelete={() => refetch()} />}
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
