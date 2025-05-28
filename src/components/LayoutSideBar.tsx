import {
  PieChartOutlined,
  ProductOutlined,
  DropboxOutlined,
  AppleOutlined,
  StarOutlined,
  UserOutlined,
  AuditOutlined,
} from "@ant-design/icons";
import { Menu, MenuProps } from "antd";
import { useNavigate } from "react-router";
import { profileStore } from "../stores/profileStore";
import { getFirstMenu } from "../util";

type MenuItem = Required<MenuProps>["items"][number];

export default function LayoutSideBar() {
  const navigate = useNavigate();
  const { profile } = profileStore();

  const abilities = profile?.abilities || [];
  function getItem(
    condition: boolean,
    label: React.ReactNode,
    key: React.Key,
    icon?: React.ReactNode,
    children?: MenuItem[]
  ): MenuItem {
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
  const canViewFeedback = abilities.includes("feedback:view");
  const canCreatePurchase = abilities.includes("purchase:create");
  const canCreatePromotion = abilities.includes("promotion:create");
  const canViewPromotion = abilities.includes("promotion:view");
  const canViewUser = abilities.includes("user:view");
  const canViewCustomer = abilities.includes("customer:view");
  const canViewRole = abilities.includes("role:view");
  const canViewOrder = abilities.includes("order:view");
  const canViewApplyShop = abilities.includes("apply-shop:view");
  const canViewAbility = abilities.includes("ability:view");
  const canViewFeature = abilities.includes("feature:view");
  const canCreateFeature = abilities.includes("feature:create");
  const defaultSelectedKey = getFirstMenu(abilities) ?? "/dashboard";

  const items: MenuItem[] = [
    getItem(canViewDashboard, "Dashboard", "/dashboard", <PieChartOutlined />),
    getItem(
      canViewProduct || canCreateProduct,
      "Product",
      "sub-products",
      <ProductOutlined />,
      [
        getItem(canViewProduct, "List", "/products"),
        getItem(canCreateProduct, "Create", "/products/create"),
      ]
    ),
    getItem(
      canViewCategory || canCreateCategory,
      "Category",
      "sub-categories",
      <DropboxOutlined />,
      [
        getItem(canViewCategory, "List", "/categories"),
        getItem(canCreateCategory, "Create", "/categories/create"),
      ]
    ),
    getItem(
      canViewBrand || canCreateBrand,
      "Brand",
      "sub-brands",
      <AppleOutlined />,
      [
        getItem(canViewBrand, "List", "/brands"),
        getItem(canCreateBrand, "Create", "/brands/create"),
      ]
    ),
    getItem(
      canViewPurchase || canCreatePurchase,
      "Purchase",
      "/purchase",
      <StarOutlined />,
      [
        getItem(canViewPurchase, "List", "/purchases"),
        getItem(canCreatePurchase, "Create", "/purchases/create"),
      ]
    ),
    getItem(
      canViewPromotion || canCreatePromotion,
      "Promotion",
      "/promotion",
      <StarOutlined />,
      [
        getItem(canViewPromotion, "List", "/promotions"),
        getItem(canCreatePromotion, "Create", "/promotions/create"),
      ]
    ),
    getItem(canViewFeedback, "Feedback", "/feedback", <UserOutlined />),
    getItem(canViewCustomer, "Customer", "/customers", <UserOutlined />),
    getItem(canViewApplyShop, "ApplyShop", "/apply-shops", <UserOutlined />),
    getItem(canViewOrder, "Order", "/orders", <StarOutlined />),
    getItem(canViewUser, "User", "/users", <UserOutlined />),
    getItem(canViewRole, "Role", "/roles", <AuditOutlined />),
    getItem(canViewAbility, "Ability", "/abilities", <StarOutlined />),
    getItem(
      canViewFeature || canCreateFeature,
      "Feature",
      "/features",
      <StarOutlined />
    ),
  ];

  return (
    <Menu
      onClick={(item) => {
        navigate(item.key);
      }}
      theme="dark"
      defaultSelectedKeys={[defaultSelectedKey]}
      mode="inline"
      items={items}
    />
  );
}
