import { Form, Input, message, Modal } from "antd";
import type { Specification } from "../../types";
import { useState } from "react";

type Props = {
  onClose: () => void;
  onSave: (specification: Specification) => void;
}
export default function NewSpecificationModal(props: Props) {
  const [specification, setSpecification] = useState<Specification>({
    title: "",
    description: ""
  });
  const { onClose, onSave } = props

  return (
    <Modal
      centered open={ true }
      onCancel={ onClose }
      onClose={ onClose }
      title="New Specification"
      onOk={ () => {
        if (specification.title.trim() === "" || specification.description.trim() === "") {
          message.error("Title and description are required")
          return;
        }
        onSave(specification)
      } }>
      <Form layout="vertical">
        <Form.Item<Specification> rules={ [{ required: true }] } label="Title" name="title">
          <Input value={ specification.title } onChange={ (e) => {
            setSpecification({
              ...specification,
              title: e.target.value
            })
          } } />
        </Form.Item>
        <Form.Item<Specification> rules={ [{ required: true }] } label="Description" name="description">
          <Input value={ specification.description } onChange={ (e) => {
            setSpecification({
              ...specification,
              description: e.target.value
            })
          } } />
        </Form.Item>
      </Form>
    </Modal>
  )
}