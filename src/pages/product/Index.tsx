import { useSuspenseQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import { Brand, Category, Product } from "../../types";
import { Button, Space, Table, Image } from "antd";
import { CiEdit } from "react-icons/ci";
import { MdOutlineDelete } from "react-icons/md";
import MainPage from "../../layouts/MainPage";
import { config } from "../../util/config";

type ApiData = Product & {
  brand: Brand;
  category: Category;
};
export default function ProductPage() {
  const { data, isPending } = useSuspenseQuery({
    queryKey: ["product"],
    queryFn: async () => {
      const res = await request<ApiData[]>({
        url: "/products",
      });
      if (res instanceof Error) {
        throw new Error("Failed to fetch brands");
      }

      return res;
    },
  });

  const handleEdit = (id: number) => {
    console.log(id);
  };
  const handleDelete = (id: number) => {
    console.log(id);
  };

  return (
    <MainPage loading={isPending}>
      <div className="main-page-header">
        <Table
          dataSource={data}
          className=""
          columns={[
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
