import { Spin } from "antd";
import { ReactNode } from "react";

type Props = {
  loading?: boolean;
  children: ReactNode;
};

function MainPage(props: Props) {
  const { children, loading = false } = props;
  if (loading) {
    return <Spin spinning={loading}>{children}</Spin>;
  }
  return <>{children}</>;
}

export default MainPage;
