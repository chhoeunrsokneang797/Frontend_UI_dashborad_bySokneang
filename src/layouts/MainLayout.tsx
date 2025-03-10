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
import { isAllowedUrl } from "../util";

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
    const abilities = profile?.abilities || [];
    const currentPath = location.pathname;
    if (!isAllowedUrl(currentPath, abilities)) {
      navigate("/404");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, location.pathname]);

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

  const canViewDashboard = abilities.includes("dashboard:view");
  const canViewProduct = abilities.includes("product:view");
  const canCreateProduct = abilities.includes("product:create");
  const canViewCategory = abilities.includes("category:view");
  const canCreateCategory = abilities.includes("category:create");
  const canViewBrand = abilities.includes("brand:view");
  const canCreateBrand = abilities.includes("brand:create");
  const canViewPurchase = abilities.includes("purchase:view");
  const canCreatePurchase = abilities.includes("purchase:create");
  const canViewUser = abilities.includes("user:view");
  const canCreateUser = abilities.includes("user:create");
  const canViewRole = abilities.includes("role:view");
  const canViewOrder = abilities.includes("order:view");
  const canViewAbility = abilities.includes("ability:view");

  const items: MenuItem[] = [
    getItem(canViewDashboard, "Dashboard", "/dashboard", <PieChartOutlined />),
    getItem(canViewProduct || canCreateProduct, "Product", "sub-products", <ProductOutlined />, [
      getItem(canViewProduct, "List", "/products"),
      getItem(canCreateProduct, "Create", "/products/create"),
    ]),
    getItem(canViewCategory || canCreateCategory, "Category", "sub-categories", <DropboxOutlined />, [
      getItem(canViewCategory, "List", "/categories"),
      getItem(canCreateCategory, "Create", "/categories/create"),
    ]),
    getItem(canViewBrand || canCreateBrand, "Brand", "sub-brands", <AppleOutlined />, [
      getItem(canViewBrand, "List", "/brands"),
      getItem(canCreateBrand, "Create", "/brands/create"),
    ]),
    getItem(canViewUser || canCreateUser, "User", "sub-users", <UserOutlined />, [
      getItem(canViewUser, "List", "/users"),
      getItem(canCreateUser, "Create", "/users/create"),
    ]),
    getItem(canViewRole, "Role", "/roles", <AuditOutlined />),
    getItem(canViewAbility, "Ability", "/abilities", <StarOutlined />),
    getItem(canViewOrder, "Order", "/order", <StarOutlined />),
    getItem(canViewPurchase || canCreatePurchase, "Purchase", "/purchase", <StarOutlined />, [
      getItem(canViewPurchase, "List", "/purchases"),
      getItem(canCreatePurchase, "Create", "/purchases/create"),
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
