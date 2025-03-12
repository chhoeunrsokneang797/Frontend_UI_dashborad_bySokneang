import { useQuery } from "@tanstack/react-query";
import { Button, Space, Table, Image, Spin, TableProps, Input, InputRef } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import { getAllBrand } from "../../requests/brand";
import { Brand } from "../../types";
import { defaultImage } from "../../constants";
import { profileStore } from "../../stores/profileStore";
import { confirmDelete } from "../../util";
import { useEffect, useRef, useState } from "react";

export default function BrandPage() {
  const navigate = useNavigate();
  const { profile } = profileStore();
  const inputRef = useRef<InputRef>(null);
  const [filteredBrands, setFilteredBrands] = useState<Brand[]>([]);
  const { data, isPending, refetch } = useQuery({
    queryKey: ["brand"],
    queryFn: getAllBrand,
  });
  const abilities = profile?.abilities || [];
  const allBrands = data?.data ?? [];
  useEffect(() => {
    setFilteredBrands(data?.data ?? []);
  }, [data?.data]);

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
      key: "description",
      title: "Description",
      dataIndex: "description",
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

  function handleSearch() {
    const searchValue = inputRef.current?.input?.value;
    if (!searchValue) {
      setFilteredBrands(allBrands);
      return;
    }
    const filtered = allBrands.filter((brand) => brand.name.toLowerCase().includes(searchValue.toLowerCase()));
    setFilteredBrands(filtered);
  }
  return (
    <div className="main-page-header">
      <div className="flex justify-center gap-3 max-w-xl mx-auto my-3">
        <Input ref={inputRef} placeholder="Search..." className="w-full flex-1" />
        <Button onClick={handleSearch} type="primary">
          Search
        </Button>
      </div>
      <Table dataSource={filteredBrands} columns={columns} />
    </div>
  );
}
