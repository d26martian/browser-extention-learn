import React, { useEffect, useState } from 'react';
import Popup from './pages/Popup/PopupPage';
import Options from './pages/Options/OptionsPage';

// Определяем типы для глобального объекта chrome
declare global {
  interface Window {
    chrome: typeof chrome;
  }
}

const App: React.FC = () => {
  const [page, setPage] = useState<'popup' | 'options'>('popup');
  const [isLoading, setIsLoading] = useState(true);

  // Определяем, какую страницу показывать на основе URL
  useEffect(() => {
    const determinePage = () => {
      const url = window.location.href;
      
      if (url.includes('options.html') || url.includes('options')) {
        setPage('options');
        document.title = 'Настройки расширения';
      } else {
        setPage('popup');
        document.title = 'Мое расширение';
      }
      
      setIsLoading(false);
    };

    determinePage();
  }, []);

  // Обработчик глобальных ошибок React
  useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error('Ошибка в приложении:', error);
    };

    window.addEventListener('error', handleError);
    
    // Очистка слушателя
    return () => {
      window.removeEventListener('error', handleError);
    };
  }, []);

  // Показываем спиннер загрузки, пока определяем страницу
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Загрузка...</p>
      </div>
    );
  }

  // Рендерим соответствующую страницу
  return (
    <div className={`app ${page}`}>
      {page === 'popup' ? <Popup /> : <Options />}
    </div>
  );
};

export default App;