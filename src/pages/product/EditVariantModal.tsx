import { Button, Form, Input, InputNumber, Modal, Select, Upload, UploadFile } from "antd";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState } from "react";
import { Attribute, ProductVariantForm } from "../../types";
import { ProductVariant } from "../../enums/productVariant";
import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import { RcFile } from "antd/es/upload";

type Props = {
  onClose: () => void;
  variant: ProductVariantForm;
  onSave: (data: ProductVariantForm) => void;
}
export default function EditVariantModal(props: Props) {
  const { onClose, onSave, variant, } = props
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [form] = Form.useForm<ProductVariantForm>();
  useEffect(() => {
    form.setFieldsValue(variant)
    if (variant.attributes) {
      setAttributes(variant.attributes)
    }
    if (variant.image && variant.image instanceof File) {
      const file = variant.image
      const uploadFile: UploadFile = {
        uid: file.name + '-' + file.lastModified,
        name: file.name,
        status: 'done',
        size: file.size,
        type: file.type,
        originFileObj: file as RcFile,
      };
      setFileList([uploadFile])
    }
  }, [variant, form])
  const variantOptions = (Object.values(ProductVariant) as Array<keyof typeof ProductVariant>).map((value) => ({
    label: Object.keys(ProductVariant).find(key => ProductVariant[key as keyof typeof ProductVariant] === value) || value,
    value: value
  }));
  return (
    <Modal
      centered
      open={ true }
      onCancel={ onClose }
      onClose={ onClose }
      title="Edit Variant"
      onOk={ () => {
        const file = fileList[0];
        const imageFile = file?.originFileObj || null;
        const uniqueAttributes = attributes.reduce((acc, attribute) => {
          const entries = Object.entries(attribute);
          if (entries.length === 0) return acc;
          const [attributeKey, attributeValue] = entries[0];
          const isValidVariantKey = (key: string): key is keyof typeof ProductVariant => {
            return Object.values(ProductVariant).includes(key as ProductVariant);
          };
          if (attributeKey &&
            attributeValue &&
            typeof attributeValue === 'string' &&
            attributeValue.trim() !== '' &&
            isValidVariantKey(attributeKey) &&
            !acc.some(item => Object.keys(item)[0] === attributeKey)) {
            return [...acc, { [attributeKey]: attributeValue } as Attribute];
          }
          return acc;
        }, [] as Attribute[]);
        const updatedVariant = {
          ...form.getFieldsValue(),
          key: variant.key,
          attributes: uniqueAttributes,
          image: imageFile
        }
        onSave(updatedVariant);
      }
      }
    >
      <Form layout="vertical" form={ form } >
        <div className="flex gap-3 items-center">
          <h6>Variants</h6>
          <Button
            size="small"
            variant="solid"
            color="green"
            title="Add New Variant"
            onClick={ () => {
              const firstVariantKey = Object.values(ProductVariant)[0];
              const newAttribute = { [firstVariantKey]: '' } as Attribute;
              setAttributes([...attributes, newAttribute]);
            } }
          >
            <PlusOutlined />
          </Button>
        </div>
        { attributes.map((attr, index) => {
          const entries = Object.entries(attr);
          const [currentKey, currentValue] = entries.length > 0 ? entries[0] : ['', ''];
          const isValidVariantKey = (key: string): key is keyof typeof ProductVariant => {
            return Object.values(ProductVariant).includes(key as ProductVariant);
          };
          const typedCurrentKey = currentKey && isValidVariantKey(currentKey) ? currentKey : undefined;
          return (
            <div className="flex gap-3" key={ index }>
              <Form.Item className="flex-1" label="Type" >
                <Select
                  options={ variantOptions }
                  value={ typedCurrentKey }
                  placeholder="Select type..."
                  onChange={ (newKey: keyof typeof ProductVariant) => {
                    const updatedAttributes = [...attributes];
                    updatedAttributes[index] = { [newKey]: currentValue || '' } as Attribute;
                    setAttributes(updatedAttributes);
                  } }
                />
              </Form.Item>
              <Form.Item className="flex-1" label="Value" >
                <Input
                  value={ currentValue || '' }
                  placeholder="Enter value..."
                  onChange={ (e) => {
                    const updatedAttributes = [...attributes];
                    if (typedCurrentKey) {
                      updatedAttributes[index] = { [typedCurrentKey]: e.target.value } as Attribute;
                      setAttributes(updatedAttributes);
                    }
                  } }
                />
              </Form.Item>
              <Form.Item>
                <Button
                  size="small"
                  variant="solid"
                  color="red"
                  title="Remove"
                  onClick={ () => {
                    const updatedAttributes = [...attributes];
                    updatedAttributes.splice(index, 1);
                    setAttributes(updatedAttributes);
                  } }
                >
                  <CloseOutlined />
                </Button>
              </Form.Item>
            </div>
          )
        }) }
        <Form.Item<ProductVariantForm>
          label="Sale Price"
          name="salePrice"
          rules={ [{ required: true }] }
        >
          <InputNumber
            min={ 0 }
            placeholder="Sale price..."
            style={ { width: "100%" } }
          />
        </Form.Item>
        <Form.Item<ProductVariantForm> label="Discount" name="discount">
          <InputNumber
            suffix="%"
            min={ 0 }
            placeholder="Discount..."
            style={ { width: "100%" } }
          />
        </Form.Item>
        <Form.Item<ProductVariantForm>
          label="Quantity"
          name="quantity"
          rules={ [{ required: true }] }
        >
          <InputNumber
            min={ 0 }
            placeholder="Quantity..."
            style={ { width: "100%" } }
          />
        </Form.Item>
        <Form.Item<ProductVariantForm> label="Image" name="image">
          <Upload
            onChange={ (info) => {
              const fileList = info.fileList;
              setFileList(fileList);
            } }
            className="cursor-pointer"
            listType="picture-circle"
            fileList={ fileList }
            maxCount={ 1 }
          >
            <UploadButton loading={ false } />
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
}