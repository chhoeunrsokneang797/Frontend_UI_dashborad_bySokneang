import { Button, ButtonProps } from "antd";
import { MdOutlineDelete } from "react-icons/md";

export default function DeleteButton(props: ButtonProps) {
  return (
    <Button danger type="primary" {...props}>
      <MdOutlineDelete />
    </Button>
  );
}
