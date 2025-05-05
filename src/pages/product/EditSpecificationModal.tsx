import { Form, Input, message, Modal } from "antd";
import type { Specification } from "../../types";
import { useState } from "react";

type Props = {
  specification: Specification;
  onClose: () => void;
  onSave: (specification: Specification) => void;
}
export default function EditSpecificationModal(props: Props) {
  const { specification, onClose, onSave } = props
  const [specificationData, setSpecificationData] = useState(specification);
  return (
    <Modal
      centered
      open={ true }
      onCancel={ onClose }
      onClose={ onClose }

      onOk={ () => {
        if (specificationData.title.trim() === "" || specificationData.description.trim() === "") {
          message.error("Title and description are required")
          return;
        }
        onSave(specificationData)
      } }>
      <Form layout="vertical" initialValues={ {
        title: specification.title,
        description: specification.description
      } } >
        <Form.Item<Specification> rules={ [{ required: true }] } label="Title" name="title">
          <Input value={ specificationData.title } onChange={ (e) => {
            setSpecificationData({
              ...specificationData,
              title: e.target.value
            })
          } } />
        </Form.Item>
        <Form.Item<Specification> rules={ [{ required: true }] } label="Description" name="description">
          <Input value={ specificationData.description } onChange={ (e) => {
            setSpecificationData({
              ...specificationData,
              description: e.target.value
            })
          } } />
        </Form.Item>
      </Form>
    </Modal>
  )
}