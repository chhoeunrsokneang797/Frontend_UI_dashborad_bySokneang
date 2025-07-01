import {
  Table,
  Button,
  Divider,
} from 'antd';
import type { DeliveryCondition } from '../../types';
import { DeleteOutlined } from '@ant-design/icons';
import EditableCell from './EditableCell';

interface DeliveryConditionProps {
  deliveryConditions?: DeliveryCondition[];
  onDeliveryConditionChange: (deiliveryCondition: DeliveryCondition[]) => void;
}

const DeliveryConditionManager: React.FC<DeliveryConditionProps> = ({
  deliveryConditions = [],
  onDeliveryConditionChange
}) => {



  const handleChange = <T extends keyof DeliveryCondition>(
    index: number,
    field: T,
    value: DeliveryCondition[T]
  ) => {
    const updated = [...deliveryConditions];
    updated[index] = { ...updated[index], [field]: value };
    onDeliveryConditionChange(updated);
  };
  return (
    <>
      <Divider dashed style={ { borderColor: 'black' } } />
      <h6 className='font-bold text-lg'>Delivery Condition</h6>
      <Table
        rowKey={ (record) => `${record.minimumQuantity}-${record.totalFee}-${record.perUnitFee}` }
        dataSource={ deliveryConditions }
        pagination={ false }
        columns={ [
          {
            title: 'Minimum Quantity',
            render: (_, record, index) => (
              <EditableCell
                value={ record.minimumQuantity }
                onSave={ (val) => handleChange(index, 'minimumQuantity', val) }
                inputType="number"
                inputProps={ {
                  style: { width: "100%" },
                  min: 0,
                } }
              />
            )
          },
          {
            title: 'Per Unit Fee',
            render: (_, record, index) => (
              <EditableCell
                value={ record.perUnitFee }
                onSave={ (val) => handleChange(index, 'perUnitFee', val) }
                inputType="number"
                inputProps={ {
                  style: { width: "100%" },
                  min: 0,
                } }
              />
            )
          },
          {
            title: 'Total Fee',
            render: (_, record, index) => (
              <EditableCell
                value={ record.totalFee }
                onSave={ (val) => handleChange(index, 'totalFee', val) }
                inputType="number"
                inputProps={ {
                  style: { width: "100%" },
                  min: 0,
                } }
              />
            )
          },
          {
            title: 'Action',
            render: (_, _record, index) => (
              <Button
                size='small'
                variant='solid'
                color='danger'
                onClick={ () => {
                  const updated = [...deliveryConditions];
                  updated.splice(index, 1);
                  onDeliveryConditionChange(updated);
                } }
              >
                <DeleteOutlined />
              </Button>
            )
          },
        ] }
      />
      <Button block type="dashed" onClick={ () => {
        const newDeliveryCondition: DeliveryCondition = {
          minimumQuantity: 0,
        }
        onDeliveryConditionChange([...deliveryConditions, newDeliveryCondition]);
      }
      } icon="+">
        Add Delivery Condition
      </Button>
    </>

  );
};

export default DeliveryConditionManager;
