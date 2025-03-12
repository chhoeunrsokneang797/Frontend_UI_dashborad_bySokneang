import { Button, Space, Spin, Table, TableProps } from "antd";
import { useQuery } from "@tanstack/react-query";
import { Product, Purchase, User } from "../../types";
import { useNavigate } from "react-router";
import { confirmDelete } from "../../util";
import { getAllPurchase } from "../../requests/purchase";
import { CiEdit } from "react-icons/ci";
import { MdOutlineDelete } from "react-icons/md";
import { profileStore } from "../../stores/profileStore";
import dayjs from "dayjs";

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
      render: (product: Product) => product.name,
    },
    {
      key: "purchaseDate",
      title: "Purchase Date",
      dataIndex: "purchaseDate",
      render: (date) => dayjs(date).format("DD-MM-YYYY"),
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
      render: (date) => (date ? dayjs(date).format("DD-MM-YYYY") : ""),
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
              onClick={() => confirmDelete({ url: `/peurchases/${id}`, onClose: refetch })}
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
