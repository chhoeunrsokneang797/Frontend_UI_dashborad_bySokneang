import { Button, Form } from "antd";

type Props = {
  onCancel: () => void;
  onSubmit?: () => void;
};
export default function SubmitButtonGroup({ onCancel, onSubmit }: Props) {
  function RenderSubmitButton() {
    if (onSubmit) {
      return (
        <Button htmlType="button" type="primary" onClick={ onSubmit }>
          Submit
        </Button>
      );
    } else {
      return (
        <Button htmlType="submit" type="primary">
          Submit
        </Button>
      );
    }
  }
  return (
    <Form.Item label={ null }>
      <div className="space-x-3 text-center">
        <Button htmlType="button" type="primary" danger onClick={ onCancel }>
          Cancel
        </Button>
        <RenderSubmitButton />
      </div>
    </Form.Item>
  );
}
