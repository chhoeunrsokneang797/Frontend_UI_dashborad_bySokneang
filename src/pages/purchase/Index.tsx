import { Button, Modal, Space, Spin, Table, TableProps } from "antd";
import { useQuery } from "@tanstack/react-query";
import { Product, Purchase, User } from "../../types";
import { useNavigate } from "react-router";
import { formatDate } from "../../util";
import { getAllPurchase } from "../../requests/purchase";
import { CiEdit } from "react-icons/ci";
import { MdOutlineDelete } from "react-icons/md";
import { profileStore } from "../../stores/profileStore";
import { request } from "../../util/request";
export default function PurchasePage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const { data, isPending, refetch } = useQuery({
    queryKey: ["purchases"],
    queryFn: () => getAllPurchase({ withUser: true, withProduct: true }),
  });
  const abilities = profile?.abilities || [];
  if (isPending) {
    return <Spin fullscreen={true} />;
  }

  const handleDelete = (id: number) => {
    Modal.confirm({
      centered: true,
      okType: "danger",
      title: "Are you sure you want to delete this purchase?",
      onOk: async () => {
        const res = await request<Purchase>({
          url: `/purchases/${id}`,
          method: "DELETE",
        });
        if (res.error) {
          Modal.error({
            title: "Error",
            content: "Failed to delete purchase. Please try again later.",
          });
          return;
        }
        Modal.success({
          title: "Success",
          content: "Purchase deleted successfully.",
        });
        refetch();
      },
    });
  };

  const columns: TableProps<Purchase>["columns"] = [
    {
      key: "userId",
      title: "User",
      dataIndex: "user",
      render: (user: User) => user.name,
    },
    {
      key: "productId",
      title: "Product",
      dataIndex: "product",
      render: (product: Product) => product.productName,
    },
    {
      key: "purchaseDate",
      title: "Purchase Date",
      dataIndex: "purchaseDate",
      render: (date) => formatDate(date),
    },
    {
      key: "quantity",
      title: "Quantity",
      dataIndex: "quantity",
    },
    {
      key: "discount",
      title: "Discount",
      dataIndex: "discount",
    },
    {
      key: "paymentTypeText",
      title: "Payment Type",
      dataIndex: "paymentTypeText",
    },
    {
      key: "paymentDate",
      title: "Payment Date",
      dataIndex: "paymentDate",
      render: (date) => (date ? formatDate(date) : ""),
    },
    {
      key: "action",
      title: "Action",
      align: "center",
      dataIndex: "id",
      render: (id: number) => (
        <Space>
          {abilities.includes("purchase:update") && (
            <Button
              type="primary"
              onClick={() => navigate("/purchases/edit/" + id)}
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
          {abilities.includes("purchase:delete") && (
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
  return <Table columns={columns} dataSource={data?.data} />;
}
