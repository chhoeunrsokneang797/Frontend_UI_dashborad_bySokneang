import { Form, InputNumber, message, Modal } from "antd";
import type { DeliveryCondition } from "../../types";
import { useState } from "react";

type Props = {
  deliveryCondition: DeliveryCondition;
  onClose: () => void;
  onSave: (deliveryCondition: DeliveryCondition) => void;
};
export default function EditDeliveryConditionModel(props: Props) {
  const { deliveryCondition, onClose, onSave } = props;
  const [deliveryConditionData, setDeliveryConditionData] =
    useState(deliveryCondition);
  return (
    <Modal
      centered
      open={ true }
      onCancel={ onClose }
      onClose={ onClose }
      onOk={ () => {
        if (
          deliveryConditionData.minimumQuantity <= 0 ||
          (deliveryConditionData.perUnitFee &&
            deliveryConditionData.perUnitFee < 0) ||
          (deliveryConditionData.totalFee && deliveryConditionData.totalFee < 0)
        ) {
          message.error(
            "Minimum quantity must be greater than 0, and fees cannot be negative"
          );
          return;
        }
        onSave(deliveryConditionData);
      } }
    >
      <Form
        layout="vertical"
        initialValues={ {
          minimumQuantity: deliveryCondition.minimumQuantity,
          perUnitFee: deliveryCondition.perUnitFee,
          totalFee: deliveryCondition.totalFee,
        } }
      >
        <Form.Item<DeliveryCondition>
          rules={ [
            { required: true, message: "Minimum quantity is required" },
            {
              type: "number",
              min: 1,
              message: "Minimum quantity must be greater than 0",
            },
          ] }
          label="MinimumQuantity"
          name="minimumQuantity"
        >
          <InputNumber
            style={ { width: "100%" } }
            placeholder="Enter minimum quantity"
            min={ 1 }
            value={ deliveryConditionData.minimumQuantity }
            onChange={ (val) =>
              setDeliveryConditionData((prev) => ({
                ...prev,
                minimumQuantity: Number(val) || 1,
              }))
            }
          />
        </Form.Item>
        <Form.Item<DeliveryCondition>
          rules={ [
            {
              type: "number",
              min: 0,
              message: "Per unit fee must be greater than 0",
            },
          ] }
          label="Per Unit Fee"
          name="perUnitFee"
        >
          <InputNumber
            style={ { width: "100%" } }
            placeholder="Enter per unit fee"
            min={ 0 }
            step={ 0.01 }
            precision={ 2 }
            value={ deliveryConditionData.perUnitFee }
            onChange={ (val) =>
              setDeliveryConditionData((prev) => ({
                ...prev,
                perUnitFee: Number(val) || undefined,
              }))
            }
          />
        </Form.Item>
        <Form.Item<DeliveryCondition>
          rules={ [
            {
              type: "number",
              min: 0,
              message: "Total Fee must be greater than 0",
            },
          ] }
          label="TotalFee"
          name="totalFee"
        >
          <InputNumber
            style={ { width: "100%" } }
            placeholder="Enter total fee (optional)"
            min={ 0 }
            step={ 0.01 }
            precision={ 2 }
            value={ deliveryConditionData.totalFee }
            onChange={ (val) =>
              setDeliveryConditionData((prev) => ({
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
