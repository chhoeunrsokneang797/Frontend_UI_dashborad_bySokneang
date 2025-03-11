import { useQuery } from "@tanstack/react-query";
import { Brand, Category, Product } from "../../types";
import { Button, Space, Table, Image, Spin, TableProps, Modal } from "antd";
import { CiEdit } from "react-icons/ci";
import { MdOutlineDelete } from "react-icons/md";
import { getAllProduct } from "../../requests/product";
import { useNavigate } from "react-router";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import { request } from "../../util/request";
export default function ProductPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["product"],
    queryFn: () => getAllProduct({ withCategory: true, withBrand: true }),
  });
  const abilities = profile?.abilities || [];

  const handleDelete = (id: number) => {
    Modal.confirm({
      centered: true,
      okType: "danger",
      title: "Are you sure you want to delete this product?",
      onOk: async () => {
        const res = await request<Product>({
          url: `/products/${id}`,
          method: "DELETE",
        });
        if (res.error) {
          Modal.error({
            title: "Error",
            content: "Failed to delete product. Please try again later.",
          });
          return;
        }
        Modal.success({
          title: "Success",
          content: "product deleted successfully.",
        });
        refetch();
      },
    });
  };
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const columns: TableProps<Product>["columns"] = [
    {
      key: "productName",
      title: "Product Name",
      dataIndex: "productName",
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
      render: (image: string | null) => (
        <Image src={image ?? defaultImage} width={80} alt="" />
      ),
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
          {abilities.includes("product:update") && (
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
          )}

          {abilities.includes("product:delete") && (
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
          )}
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
