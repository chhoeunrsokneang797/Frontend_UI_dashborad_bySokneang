import { DeleteOutlined } from "@ant-design/icons";
import { Button, ButtonProps, message, Modal } from "antd";
import { request } from "../util/request";
type Props = Omit<ButtonProps, "onClick"> & {
  onDelete: () => void;
  url: string;
};
export default function DeleteButton(props: Props) {
  const { onDelete, url, ...rest } = props;
  function handleClick() {
    Modal.confirm({
      title: "Delete",
      content: "Are you sure you want to delete this?",
      centered: true,
      okText: "Delete",
      okType: "danger",
      onOk: async () => {
        const res = await request({
          url,
          method: "DELETE",
        });
        if (res.error) {
          message.error({
            content: "Failed to delete. Please try again later.",
          });
          return;
        }
        message.success({
          content: "Deleted successfully.",
        });
        onDelete();
      },
    });
  }
  return (
    <Button onClick={ handleClick } danger variant="outlined" { ...rest }>
      <DeleteOutlined />
    </Button>
  );
}
