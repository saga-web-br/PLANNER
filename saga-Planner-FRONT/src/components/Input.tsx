import React, { InputHTMLAttributes, forwardRef } from 'react';

interface IInputProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
}

interface IInputProps2 extends InputHTMLAttributes<HTMLInputElement> {
  type: string;
  id?: string;
  name?: string;
  placeholder?: string;
  styleDivFormGroup?: React.CSSProperties;
  hidePlaceholder?: boolean;
}

export const SimplesInput: React.FC<IInputProps> = ({ name, type, ...rest }) => {
  return <input type={type} name={name} {...rest} />;
};

export const Input = forwardRef<HTMLInputElement, IInputProps2>(
  (
    {
      type,
      id,
      name,
      placeholder,
      styleDivFormGroup,
      hidePlaceholder,
      ...rest
    },
    ref,
  ) => {
    return (
      <div className="form-group" style={styleDivFormGroup}>
        {placeholder && (
          <label className="label-input-saga" htmlFor={id}>
            {placeholder}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          name={name}
          type={type}
          placeholder={hidePlaceholder ? '' : placeholder}
          className="form-control"
          {...rest}
        />
      </div>
    );
  },
);

Input.displayName = 'Input';
