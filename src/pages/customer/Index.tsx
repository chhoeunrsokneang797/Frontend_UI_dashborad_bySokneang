import { Form, Input, Table, TablePaginationConfig, TableProps } from "antd";
import { useQuery } from "@tanstack/react-query";
import type { User } from "../../types";
import { getAllCustomer } from "../../requests/customer";
import { useEffect, useState } from "react";
import { getDefaultQueryParams, getEnumLabel } from "../../util";
import { defaultPageSize } from "../../constants";
import { ActiveStatus } from "../../enums/activeStatus";
type SearchData = {
  search?: string;
};

type Params = SearchData & {
  page: number;
};

export default function CustomerPage() {
  const [params, setParams] = useState<Params>({
    search: undefined,
    page: 1,
  });

  const customerQuery = useQuery({
    queryKey: ["customers", params],
    queryFn: () => getAllCustomer(params),
  });

  useEffect(() => {
    if (customerQuery.data?.links && customerQuery.data.meta) {
      const allParams = getDefaultQueryParams<SearchData>(
        customerQuery.data.links.first
      );
      setParams((prev) => ({
        ...prev,
        page: customerQuery.data.meta?.current_page ?? 1,
        search: allParams.search ?? undefined,
      }));
    }
  }, [customerQuery.data]);

  function onFinish(values: SearchData) {
    setParams({ ...params, ...values, page: 1 }); // Reset to first page on search
    customerQuery.refetch();
  }
  function handleTableChange(pagination: TablePaginationConfig) {
    const { current } = pagination;
    if (current !== undefined && current !== params.page) {
      setParams((prev) => ({
        ...prev,
        page: current,
      }));
      customerQuery.refetch();
    }
  }
  const columns: TableProps<User>["columns"] = [
    {
      key: "name",
      title: "Name",
      dataIndex: "name",
    },
    {
      key: "email",
      title: "Email",
      dataIndex: "email",
    },
    {
      key: "phone",
      title: "Phone",
      dataIndex: "phone",
    },
    {
      key: "address",
      title: "Address",
      dataIndex: "address",
    },
    {
      key: "status",
      title: "Status",
      dataIndex: "status",
      align: "center",
      render: (status: number) => getEnumLabel(ActiveStatus, status),
    },
  ];

  return (
    <div className="main-page-header">
      <Form
        initialValues={ {
          search: params.search,
          page: params.page,
          pageSize: defaultPageSize,
        } }
        onFinish={ onFinish }
        name="Search Product"
        title="Search Product"
        layout="vertical"
      >
        <div className="grid gap-3 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <Form.Item<SearchData> label="Search" name="search">
            <Input placeholder="Search..." />
          </Form.Item>
        </div>
        <Table
          columns={ columns }
          dataSource={ customerQuery.data?.data }
          pagination={ {
            current: params.page,
            pageSize: defaultPageSize,
            total: customerQuery.data?.meta?.total,
          } }
          onChange={ handleTableChange }
          rowKey="id"
        />
      </Form>
    </div>
  );
}
