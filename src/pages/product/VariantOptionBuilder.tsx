import { ProductVariant as ProductVariantEnum } from '../../enums/productVariant';
import React from 'react';
import { Select, Button, Form, Divider } from 'antd';
import type { FormListFieldData } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';

interface VariantOptionBuilderProps {
  fields: FormListFieldData[];
  add: () => void;
  remove: (index: number) => void;
}

const VariantOptionBuilder: React.FC<VariantOptionBuilderProps> = ({ fields, add, remove }) => {
  return (
    <>
      <Divider dashed style={ { borderColor: 'black' } } />
      <h6 className='font-bold text-lg mb-3'>Variant Options</h6>
      { fields.map(({ key, name }) => (
        <div key={ key } className='flex items-baseline gap-3'>
          <Form.Item
            name={ [name, 'key'] }
            className='flex-1'
            rules={ [{ required: true }] }
          >
            <Select
              placeholder="Select option"
              options={ Object.values(ProductVariantEnum).map((v) => ({
                value: v,
                label: v
              })) }
            />
          </Form.Item>
          <Form.Item
            name={ [name, 'values'] }
            rules={ [{ required: true }] }
            className='flex-2'
          >
            <Select
              mode="tags"
              placeholder="Enter values"
            />
          </Form.Item>
          <Button danger icon={ <DeleteOutlined /> } onClick={ () => remove(name) } />
        </div>
      )) }
      <Button block type="dashed" className='mb-3' onClick={ add } icon={ <PlusOutlined /> }>
        Add Option
      </Button>
    </>
  );
};

export default VariantOptionBuilder;
