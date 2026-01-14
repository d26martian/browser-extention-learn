import React, { useId } from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'medium',
  className = '',
}) => {
  // Генерируем уникальный ID для связи label с input
  const id = useId();
  
  // Обработчик клика
  const handleClick = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };
  
  // Обработчик нажатия клавиш
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onChange(!checked);
    }
  };
  
  // Классы для разных размеров
  const sizeClasses = {
    small: 'toggle-small',
    medium: 'toggle-medium',
    large: 'toggle-large',
  }[size];
  
  // Классы состояния
  const stateClasses = [
    checked ? 'toggle-checked' : '',
    disabled ? 'toggle-disabled' : '',
    sizeClasses,
    className
  ].filter(Boolean).join(' ');
  
  return (
    <div 
      className={`toggle-wrapper ${stateClasses}`}
      role="switch"
      aria-checked={checked}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="toggle-input"
        aria-hidden="true"
      />
      
      <div className="toggle-track">
        <div className="toggle-thumb" />
      </div>
      
      {(label || description) && (
        <div className="toggle-text">
          {label && (
            <label htmlFor={id} className="toggle-label">
              {label}
            </label>
          )}
          
          {description && (
            <p className="toggle-description">{description}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default React.memo(Toggle);