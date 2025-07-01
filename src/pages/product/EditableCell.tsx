import React, { useEffect, useState } from 'react';
import { Input, InputNumber } from 'antd';
import type { InputProps, InputNumberProps } from 'antd';

type EditableCellProps =
  | {
    inputType?: 'text';
    value?: string;
    onSave: (value: string) => void;
    inputProps?: InputProps;
  }
  | {
    inputType: 'number';
    value?: number;
    onSave: (value: number) => void;
    inputProps?: InputNumberProps;
  };

const EditableCell: React.FC<EditableCellProps> = (props) => {
  const inputType = props.inputType ?? 'text';

  const [localValue, setLocalValue] = useState<string | number | undefined>(props.value);

  useEffect(() => {
    setLocalValue(props.value);
  }, [props.value]);

  const handleCommit = () => {
    if (localValue !== props.value) {
      props.onSave(localValue as never); // safe due to discriminated union
    }
  };

  if (inputType === 'number') {
    const numberProps = props as Extract<EditableCellProps, { inputType: 'number' }>;
    return (
      <InputNumber
        value={ localValue as number }
        onChange={ (val) => {
          setLocalValue(val ?? undefined);
        } }
        onBlur={ handleCommit }
        onPressEnter={ handleCommit }
        { ...(numberProps.inputProps ?? {}) }
      />
    );
  }

  const textProps = props as Extract<EditableCellProps, { inputType?: 'text' }>;
  return (
    <Input
      value={ localValue as string }
      onChange={ (e) => setLocalValue(e.target.value) }
      onBlur={ handleCommit }
      onPressEnter={ handleCommit }
      { ...(textProps.inputProps ?? {}) }
    />
  );
};

export default EditableCell;
