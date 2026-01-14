import React, { useState } from 'react';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  type?: 'text' | 'email' | 'password' | 'number' | 'search';
  label?: string;
  placeholder?: string;
  error?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  onChange?: (value: string) => void;
  className?: string;
}

const Input: React.FC<InputProps> = ({
  type = 'text',
  label,
  placeholder,
  error,
  startIcon,
  endIcon,
  value: externalValue,
  onChange,
  className = '',
  ...props
}) => {
  // Локальное состояние для неуправляемого режима
  const [internalValue, setInternalValue] = useState('');
  
  // Используем внешнее или внутреннее значение
  const value = externalValue !== undefined ? externalValue : internalValue;
  
  // Обработчик изменения
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    
    // Обновляем внутреннее состояние если нет внешнего управления
    if (externalValue === undefined) {
      setInternalValue(newValue);
    }
    
    // Вызываем внешний обработчик
    if (onChange) {
      onChange(newValue);
    }
  };
  
  // Класс для корневого элемента
  const rootClasses = [
    'input-wrapper',
    error ? 'input-error' : '',
    startIcon ? 'input-with-start-icon' : '',
    endIcon ? 'input-with-end-icon' : '',
    props.disabled ? 'input-disabled' : '',
    className
  ].filter(Boolean).join(' ');
  
  return (
    <div className={rootClasses}>
      {label && (
        <label className="input-label">
          {label}
        </label>
      )}
      
      <div className="input-container">
        {startIcon && (
          <span className="input-start-icon">
            {startIcon}
          </span>
        )}
        
        <input
          type={type}
          className="input-field"
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          aria-invalid={!!error}
          aria-describedby={error ? `${props.id || ''}-error` : undefined}
          {...props}
        />
        
        {endIcon && (
          <span className="input-end-icon">
            {endIcon}
          </span>
        )}
      </div>
      
      {error && (
        <div 
          id={`${props.id || ''}-error`}
          className="input-error-message"
          role="alert"
        >
          {error}
        </div>
      )}
    </div>
  );
};

export default React.memo(Input);