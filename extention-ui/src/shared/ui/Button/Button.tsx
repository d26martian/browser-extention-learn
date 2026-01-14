import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  loading?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  loading = false,
  disabled = false,
  startIcon,
  endIcon,
  children,
  className = '',
  ...props
}) => {
  // Базовые классы
  const baseClasses = 'button';
  
  // Классы вариантов
  const variantClasses = {
    primary: 'button-primary',
    secondary: 'button-secondary',
    outline: 'button-outline',
    danger: 'button-danger',
  }[variant];

  // Классы размеров
  const sizeClasses = {
    small: 'button-small',
    medium: 'button-medium',
    large: 'button-large',
  }[size];

  // Дополнительные классы
  const additionalClasses = [
    variantClasses,
    sizeClasses,
    fullWidth ? 'button-full-width' : '',
    loading ? 'button-loading' : '',
    disabled || loading ? 'button-disabled' : '',
    className
  ].filter(Boolean).join(' ');

  // Обработчик клика
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !loading && props.onClick) {
      props.onClick(e);
    }
  };

  return (
    <button
      className={`${baseClasses} ${additionalClasses}`}
      disabled={disabled || loading}
      onClick={handleClick}
      type={props.type || 'button'}
      {...props}
    >
      {loading && (
        <span className="button-spinner">
          <svg className="spinner-svg" viewBox="0 0 50 50">
            <circle className="spinner-circle" cx="25" cy="25" r="20" fill="none" strokeWidth="4" />
          </svg>
        </span>
      )}
      
      <span className="button-content">
        {startIcon && !loading && (
          <span className="button-start-icon">{startIcon}</span>
        )}
        
        <span className="button-text">{children}</span>
        
        {endIcon && !loading && (
          <span className="button-end-icon">{endIcon}</span>
        )}
      </span>
    </button>
  );
};

export default React.memo(Button);