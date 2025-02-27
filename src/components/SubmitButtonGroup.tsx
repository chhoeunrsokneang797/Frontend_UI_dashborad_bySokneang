import { Button, Form } from "antd";

type Props = {
  onCancel: () => void;
};
export default function SubmitButtonGroup({ onCancel }: Props) {
  return (
    <Form.Item label={null}>
      <div className="space-x-3 text-center">
        <Button htmlType="button" type="primary" danger onClick={onCancel}>
          Cancel
        </Button>
        <Button htmlType="submit" type="primary">
          Submit
        </Button>
      </div>
    </Form.Item>
  );
}
