import React from 'react';
import {
  Table,
  Tag,
  Space,
  Checkbox,
  Upload,
  Divider,
  Select,
} from 'antd';
import type {
  ProductVariantForm,
  VariantOption,
} from '../../types';
import type {
  UploadChangeParam,
  UploadFile,
} from 'antd/es/upload';
import { ProductVariant as ProductVariantEnum } from '../../enums/productVariant';
import EditableCell from './EditableCell';
import UploadButton from '../../components/UploadButton';

interface VariantManagerProps {
  options: VariantOption;
  variants: ProductVariantForm[];
  variantImages: Record<string, UploadChangeParam<UploadFile>>;
  onVariantsChange: (variants: ProductVariantForm[]) => void;
  onVariantImagesChange: (images: Record<string, UploadChangeParam<UploadFile>>) => void;
  imageKey?: ProductVariantEnum;
  onImageKeyChange?: (key: ProductVariantEnum) => void;
}

const VariantManager: React.FC<VariantManagerProps> = ({
  options,
  variants,
  variantImages,
  onVariantsChange,
  onVariantImagesChange,
  imageKey,
  onImageKeyChange,
}) => {
  const handleChange = <T extends keyof ProductVariantForm>(
    index: number,
    field: T,
    value: ProductVariantForm[T]
  ) => {
    onVariantsChange(
      variants.map((v, i) =>
        i === index ? { ...v, [field]: value } : v
      )
    );
  };

  const handleImageUpload = (key: string) => (
    info: UploadChangeParam<UploadFile>
  ) => {
    onVariantImagesChange({
      ...variantImages,
      [key]: info,
    });
  };

  const imageKeys =
    imageKey && options[imageKey]
      ? options[imageKey]!.map((val) => `${imageKey}.${val}`)
      : [];

  return (
    <>
      <Divider dashed style={ { borderColor: 'black' } } />
      <h6 className="font-bold text-lg">Variant Images</h6>
      <div className='my-3'>
        <Select
          value={ imageKey }
          onChange={ (val) => onImageKeyChange?.(val as ProductVariantEnum) }
          placeholder="Select attribute key"
          style={ { width: 240, } }
          options={ Object.keys(options).map((key) => ({
            value: key,
            label: key,
          })) }
        />
        <div className='grid grid-cols-2 gap-3 mt-3'>
          { imageKeys.map((key) => (
            <div key={ key } className="flex items-center gap-3 border p-3 rounded-md">
              <span >{ key }</span>
              <Upload
                beforeUpload={ () => false }
                onChange={ handleImageUpload(key) }
                fileList={ variantImages[key]?.fileList ?? [] }
                className="cursor-pointer"
                listType="picture-circle"
                maxCount={ 1 }
              >
                <UploadButton loading={ false } />
              </Upload>
            </div>
          )) }
        </div>
      </div>

      <h6 className="font-bold text-lg">Variants</h6>
      <Table
        rowKey={ (record) => JSON.stringify(record.attributes) }
        dataSource={ variants }
        pagination={ false }
        columns={ [
          {
            title: 'Variant',
            render: (_, record) => (
              <Space wrap>
                { Object.entries(record.attributes ?? {}).map(
                  ([k, v]) => (
                    <Tag key={ k }>{ `${k}: ${v}` }</Tag>
                  )
                ) }
              </Space>
            ),
          },
          {
            title: 'Discount',
            render: (_, record, index) => (
              <EditableCell
                value={ record.discount }
                onSave={ (val) => handleChange(index, 'discount', val) }
                inputType="number"
                inputProps={ { style: { width: '100%' }, min: 0 } }
              />
            ),
          },
          {
            title: 'Sale Price',
            render: (_, record, index) => (
              <EditableCell
                value={ record.salePrice }
                onSave={ (val) => handleChange(index, 'salePrice', val) }
                inputType="number"
                inputProps={ { style: { width: '100%' }, min: 0 } }
              />
            ),
          },
          {
            title: 'Quantity',
            render: (_, record, index) => (
              <EditableCell
                value={ record.quantity }
                onSave={ (val) => handleChange(index, 'quantity', val) }
                inputType="number"
                inputProps={ { style: { width: '100%' }, min: 0 } }
              />
            ),
          },
          {
            title: 'Enable',
            align: 'center',
            render: (_, record, index) => (
              <Checkbox
                checked={ record.enabled }
                onChange={ (e) =>
                  handleChange(index, 'enabled', e.target.checked)
                }
              />
            ),
          },
        ] }
      />
    </>
  );
};

export default VariantManager;
