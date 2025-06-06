import { Form, InputNumber, message, Modal } from "antd";
import type { DeliveryCondition } from "../../types";
import { useState } from "react";

type Props = {
  onClose: () => void;
  onSave: (deliveryCondition: DeliveryCondition) => void;
};

export default function NewDeliveryConditionModel(props: Props) {
  const [form] = Form.useForm();
  const [deliveryCondition, setDeliveryCondition] = useState<DeliveryCondition>(
    {
      minimumQuantity: 1,
      perUnitFee: undefined,
      totalFee: undefined,
    }
  );
  const { onClose, onSave } = props;

  const handleOk = () => {
    if (
      deliveryCondition.minimumQuantity <= 0 ||
      (deliveryCondition.perUnitFee && deliveryCondition.perUnitFee < 0) ||
      (deliveryCondition.totalFee && deliveryCondition.totalFee < 0)
    ) {
      message.error(
        "Minimum quantity must be greater than 0, and fees cannot be negative"
      );
      return;
    }
    onSave(deliveryCondition);
  };

  return (
    <Modal
      centered
      open={true}
      onCancel={onClose}
      title="New Delivery Condition"
      onOk={handleOk}
    >
      <Form form={form} layout="vertical" initialValues={deliveryCondition}>
        <Form.Item<DeliveryCondition>
          rules={[
            { required: true, message: "Minimum quantity is required" },
            {
              type: "number",
              min: 1,
              message: "Minimum quantity must be greater than 0",
            },
          ]}
          label="Minimum Quantity"
          name="minimumQuantity"
        >
          <InputNumber
            style={{ width: "100%" }}
            placeholder="Enter minimum quantity"
            min={1}
            value={deliveryCondition.minimumQuantity}
            onChange={(val) =>
              setDeliveryCondition((prev) => ({
                ...prev,
                minimumQuantity: Number(val) || 1,
              }))
            }
          />
        </Form.Item>

        <Form.Item<DeliveryCondition>
          rules={[
            {
              type: "number",
              min: 0,
              message: "Per unit fee must be greater than 0",
            },
          ]}
          label="Per Unit Fee"
          name="perUnitFee"
        >
          <InputNumber
            style={{ width: "100%" }}
            placeholder="Enter per unit fee"
            min={0}
            step={0.01}
            precision={2}
            value={deliveryCondition.perUnitFee}
            onChange={(val) =>
              setDeliveryCondition((prev) => ({
                ...prev,
                perUnitFee: Number(val) || undefined,
              }))
            }
          />
        </Form.Item>

        <Form.Item<DeliveryCondition>
          rules={[
            {
              type: "number",
              min: 0,
              message: "Total Fee must be greater than 0",
            },
          ]}
          label="Total Fee"
          name="totalFee"
        >
          <InputNumber
            style={{ width: "100%" }}
            placeholder="Enter total fee (optional)"
            min={0}
            step={0.01}
            precision={2}
            value={deliveryCondition.totalFee}
            onChange={(val) =>
              setDeliveryCondition((prev) => ({
                ...prev,
                totalFee: Number(val) || undefined,
              }))
            }
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
