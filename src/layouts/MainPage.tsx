import { Spin } from "antd";
import { ReactNode } from "react";

type Props = {
  loading?: boolean;
  children: ReactNode;
};

function MainPage(props: Props) {
  const { children, loading = false } = props;
  return <Spin spinning={loading}>{children}</Spin>;
}

export default MainPage;
