import { useEffect, useState } from "react";
import { Layout } from "antd";
import { Outlet, useLocation, useNavigate } from "react-router";
import { profileStore } from "../stores/profileStore";
import { isAllowedUrl } from "../util";
import LayoutSideBar from "../components/LayoutSideBar";
import LayoutHeader from "../components/LayoutHeader";
const { Content, Sider } = Layout;
export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { profile } = profileStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!profile) {
      navigate("/login");
      return;
    }
    const abilities = profile?.abilities || [];

    const currentPath = location.pathname;
    if (!isAllowedUrl(currentPath, abilities) && profile) {
      navigate("/404");
      return;
    }
  }, [profile, location, navigate]);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
      >
        <LayoutSideBar />
      </Sider>
      <Layout>
        <LayoutHeader />
        <Content className="p-4 bg-slate-100">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
