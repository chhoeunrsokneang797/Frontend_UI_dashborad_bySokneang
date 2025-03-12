import { EditOutlined } from "@ant-design/icons";
import { Button, ButtonProps } from "antd";
export default function EditButton(props: ButtonProps) {
  return (
    <Button variant="outlined" {...props}>
      <EditOutlined />
    </Button>
  );
}
