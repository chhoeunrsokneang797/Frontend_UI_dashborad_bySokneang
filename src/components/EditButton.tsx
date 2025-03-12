import { Button, ButtonProps } from "antd";
import { MdOutlineEdit } from "react-icons/md";
export default function EditButton(props: ButtonProps) {
  return (
    <Button type="primary" {...props}>
      <MdOutlineEdit />
    </Button>
  );
}
