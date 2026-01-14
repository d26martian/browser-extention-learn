import React from 'react';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'white';
  showText?: boolean;
  text?: string;
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  color = 'primary',
  showText = false,
  text = 'Загрузка...',
  fullScreen = false,
}) => {
  // Классы для размеров
  const sizeClasses = {
    small: 'spinner-small',
    medium: 'spinner-medium',
    large: 'spinner-large',
  }[size];

  // Классы для цветов
  const colorClasses = {
    primary: 'spinner-primary',
    secondary: 'spinner-secondary',
    white: 'spinner-white',
  }[color];

  // Корневой класс
  const rootClasses = [
    'loading-spinner',
    sizeClasses,
    colorClasses,
    fullScreen ? 'spinner-full-screen' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={rootClasses}>
      <div className="spinner-container">
        <div className="spinner"></div>
        {showText && <div className="spinner-text">{text}</div>}
      </div>
    </div>
  );
};

export default React.memo(LoadingSpinner);