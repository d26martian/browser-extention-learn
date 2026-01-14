import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/globals.css';
import App from './App';

// Проверяем, запущены ли мы в браузере Chrome
const isChromeExtension = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;

// Если не в расширении, выводим предупреждение в режиме разработки
if (!isChromeExtension && process.env.NODE_ENV === 'development') {
  console.log('🚧 Работаем в режиме разработки без Chrome API');
}

// Находим корневой элемент
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Не найден элемент с id "root"');
}

// Создаем корень React
const root = ReactDOM.createRoot(rootElement);

// Рендерим приложение
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);