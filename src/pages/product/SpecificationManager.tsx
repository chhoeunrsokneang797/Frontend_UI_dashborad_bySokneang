import {
  Table,
  Button,
  Divider,
} from 'antd';
import type { Specification } from '../../types';
import { DeleteOutlined } from '@ant-design/icons';
import EditableCell from './EditableCell';

interface SpecificationProps {
  specifications?: Specification[];
  onSpecificationChange: (specifications: Specification[]) => void;
}

const SpecificationManager: React.FC<SpecificationProps> = ({
  specifications = [],
  onSpecificationChange
}) => {

  const handleChange = <T extends keyof Specification>(
    index: number,
    field: T,
    value: Specification[T]
  ) => {
    const updated = [...specifications];
    updated[index] = { ...updated[index], [field]: value };
    onSpecificationChange(updated)
  };
  return (
    <>
      <Divider dashed style={ { borderColor: 'black' } } />
      <h6 className='font-bold text-lg'>Specifications</h6>
      <Table
        rowKey={ (record) => `${record.title}-${record.description}` }
        dataSource={ specifications }
        pagination={ false }
        columns={ [
          {
            title: 'Title',
            render: (_, record, index) => (
              <EditableCell
                value={ record.title }
                onSave={ (val) => handleChange(index, 'title', val) }
                inputType="text"
              />
            )
          },
          {
            title: 'Description',
            render: (_, record, index) => (
              <EditableCell
                value={ record.description }
                onSave={ (val) => handleChange(index, 'description', val) }
                inputType="text"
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
                  const updated = [...specifications];
                  updated.splice(index, 1);
                  onSpecificationChange(updated)
                } }
              >
                <DeleteOutlined />
              </Button>
            )
          },
        ] }
      />
      <Button block type="dashed" onClick={ () => {
        const newSpecification: Specification = {
          title: "",
          description: "",
        }
        onSpecificationChange([...specifications, newSpecification]);
      } } icon="+">
        Add Specification
      </Button>
    </>
  );
};

export default SpecificationManager;
