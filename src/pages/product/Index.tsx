import { useSuspenseQuery } from "@tanstack/react-query";
import { Brand, Category, Product } from "../../types";
import { Button, Space, Table, Image, Spin, TableProps } from "antd";
import { CiEdit } from "react-icons/ci";
import { MdOutlineDelete } from "react-icons/md";
import { config } from "../../util/config";
import { getAllProduct } from "../../requests/product";
import { useNavigate } from "react-router";
export default function ProductPage() {
  const navigate = useNavigate();
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["product"],
    queryFn: getAllProduct,
  });

  const handleDelete = (id: number) => {
    console.log(id);
  };

  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const products = data.data ?? [];
  const columns: TableProps<Product>["columns"] = [
    {
      key: "productName",
      title: "productName",
      dataIndex: "productName",
    },
    {
      key: "brand",
      title: "brand",
      dataIndex: "brand",
      render: (brand: Brand) => brand.name,
    },
    {
      key: "category",
      title: "Category",
      dataIndex: "category",
      render: (category: Category) => category.name,
    },
    {
      key: "description",
      title: "description",
      dataIndex: "description",
    },
    {
      key: "purchasePrice",
      title: "purchasePrice",
      dataIndex: "purchasePrice",
    },
    {
      key: "salePrice",
      title: "salePrice",
      dataIndex: "salePrice",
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
      key: "statusText",
      title: "Status",
      dataIndex: "statusText",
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
            onClick={() => navigate("/products/edit/" + id)}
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
  ];

  return (
    <div className="main-page-header">
      <Table dataSource={products} className="" columns={columns} />
    </div>
  );
}
