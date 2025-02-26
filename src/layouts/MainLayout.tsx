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

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[]
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
  } as MenuItem;
}

const items: MenuItem[] = [
  getItem("Dashboard", "/dashboard", <PieChartOutlined />),
  // products
  getItem("Product", "sub-products", <ProductOutlined />, [
    getItem("List", "/products"),
    getItem("Create", "/products/create"),
    getItem("Edit", "/products/edit"),
  ]),
  // categories
  getItem("Category", "sub-categories", <DropboxOutlined />, [
    getItem("List", "/categories"),
    getItem("Edit", "/categories/edit"),
    getItem("Create", "/categories/create"),
  ]),
  // brands
  getItem("Brand", "sub-brands", <AppleOutlined />, [
    getItem("List", "/brands"),
    getItem("Edit", "/brands/edit"),
    getItem("Create", "/brands/create"),
  ]),
  // users
  getItem("User", "sub-users", <UserOutlined />, [
    getItem("List", "/users/list"),
    getItem("Edit", "/users/edit"),
    getItem("Create", "/users/create"),
  ]),
  /// roles
  getItem("Role", "sub-roles", <AuditOutlined />, [
    getItem("Create", "/roles/create"),
    getItem("List", "/roles/list"),
    getItem("Edit", "/roles/edit"),
    getItem("Ability", "/roles/ability"),
  ]),
  // abilities
  getItem("Ability", "sub-abilities", <StarOutlined />, [
    getItem("List", "/abilities"),
    getItem("Edit", "/abilities/edit"),
    getItem("Create", "/abilities/create"),
  ]),
];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { profile, logout } = profileStore();

  useEffect(() => {
    if (!profile) {
      navigate("/login");
    }
  }, []);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
      >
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
        <Content className="p-3 mt-3">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
