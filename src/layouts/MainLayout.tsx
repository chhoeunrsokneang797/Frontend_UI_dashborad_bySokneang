import React, { useEffect, useState } from "react";
import {
  AppleOutlined,
  AuditOutlined,
  DownOutlined,
  DropboxOutlined,
  LogoutOutlined,
  PieChartOutlined,
  ProductOutlined,
  StarOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Dropdown, Layout, Menu, Space } from "antd";
import { Outlet, useNavigate } from "react-router";
import { profileStore } from "../stores/profileStore";

const { Header, Content, Sider } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { profile, logout } = profileStore();

  useEffect(() => {
    if (!profile) {
      navigate("/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);
  const abilities = profile?.abilities || [];
  function getItem(condition: boolean, label: React.ReactNode, key: React.Key, icon?: React.ReactNode, children?: MenuItem[]): MenuItem {
    if (!condition) {
      return null;
    }
    return {
      key,
      icon,
      children,
      label,
    } as MenuItem;
  }
  const items: MenuItem[] = [
    getItem(abilities.includes("dashboard:view"), "Dashboard", "/dashboard", <PieChartOutlined />),
    getItem(true, "Product", "sub-products", <ProductOutlined />, [
      getItem(abilities.includes("product:view"), "List", "/products"),
      getItem(abilities.includes("product:create"), "Create", "/products/create"),
    ]),
    getItem(true, "Category", "sub-categories", <DropboxOutlined />, [
      getItem(abilities.includes("category:view"), "List", "/categories"),
      getItem(abilities.includes("category:create"), "Create", "/categories/create"),
    ]),
    getItem(true, "Brand", "sub-brands", <AppleOutlined />, [
      getItem(abilities.includes("brand:view"), "List", "/brands"),
      getItem(abilities.includes("brand:create"), "Create", "/brands/create"),
    ]),
    getItem(true, "User", "sub-users", <UserOutlined />, [
      getItem(abilities.includes("user:view"), "List", "/users"),
      getItem(abilities.includes("user:create"), "Create", "/users/create"),
    ]),
    getItem(abilities.includes("role:view"), "Role", "/roles", <AuditOutlined />),
    getItem(abilities.includes("ability:view"), "Ability", "/abilities", <StarOutlined />),
    getItem(abilities.includes("order:view"), "Order", "/order", <StarOutlined />),
    getItem(true, "Purchase", "/purchase", <StarOutlined />, [
      getItem(abilities.includes("purchase:view"), "List", "/purchases"),
      getItem(abilities.includes("purchase:create"), "Create", "/purchases/create"),
    ]),
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
        <Menu
          onClick={(item) => {
            navigate(item.key);
          }}
          theme="dark"
          defaultSelectedKeys={["/dashboard"]}
          mode="inline"
          items={items}
        />
      </Sider>
      <Layout>
        <Header className="text-end">
          <div className="space-x-3 text-white">
            <Dropdown
              menu={{
                items: [
                  {
                    key: "logout",
                    label: "Logout",
                    icon: <LogoutOutlined />,
                    danger: true,
                  },
                ],
                onClick: (item) => {
                  if (item.key == "logout") {
                    logout();
                    navigate("/login");
                  }
                },
              }}
            >
              <Space className="cursor-pointer">
                <div className="font-bold">{profile?.email}</div>
                <DownOutlined />
              </Space>
            </Dropdown>
          </div>
        </Header>
        <Content>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
