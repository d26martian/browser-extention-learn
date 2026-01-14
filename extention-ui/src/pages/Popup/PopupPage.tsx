import React, { useState, useEffect } from 'react';
import Button from '../components/Button';
import Toggle from '../components/Toggle';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import { useChromeStorage } from '../hooks/useChromeStorage';
import { useActiveTab } from '../hooks/useActiveTab';
import { getFromStorage, saveToStorage } from '../utils/chromeStorage';
import type { Feature, TabInfo } from '../types';

// Дефолтные настройки расширения
const DEFAULT_FEATURES: Feature[] = [
  { 
    id: 'darkMode', 
    name: 'Темная тема', 
    description: 'Включить темный режим на страницах',
    enabled: false,
    icon: '🌙'
  },
  { 
    id: 'adBlock', 
    name: 'Блокировка рекламы', 
    description: 'Скрывать рекламные блоки',
    enabled: true,
    icon: '🚫'
  },
  { 
    id: 'readerMode', 
    name: 'Режим чтения', 
    description: 'Упрощать страницы для чтения',
    enabled: false,
    icon: '📖'
  },
  { 
    id: 'nightMode', 
    name: 'Ночной режим', 
    description: 'Защищать глаза в темноте',
    enabled: false,
    icon: '🌃'
  },
];

// Тип для быстрых действий
interface QuickAction {
  id: string;
  label: string;
  icon: string;
  onClick: () => void;
}

const Popup: React.FC = () => {
  // Состояние фич с использованием кастомного хука
  const [features, setFeatures] = useChromeStorage<Feature[]>(
    'extensionFeatures',
    DEFAULT_FEATURES
  );

  // Общее состояние расширения (включено/выключено)
  const [isExtensionEnabled, setIsExtensionEnabled] = useChromeStorage<boolean>(
    'extensionEnabled',
    true
  );

  // Информация о текущей вкладке
  const { tabInfo, isLoading: tabLoading } = useActiveTab();

  // Состояние загрузки
  const [isLoading, setIsLoading] = useState(false);

  // Загружаем дополнительные данные при монтировании
  useEffect(() => {
    const loadAdditionalData = async () => {
      setIsLoading(true);
      
      try {
        // Здесь можно загружать дополнительные данные
        // Например, статистику или настройки
        const stats = await getFromStorage('usageStats');
        if (stats) {
          console.log('Загружена статистика:', stats);
        }
      } catch (error) {
        console.error('Ошибка загрузки данных:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAdditionalData();
  }, []);

  // Обработчик переключения фичи
  const handleToggleFeature = (featureId: string) => {
    setFeatures(prevFeatures => 
      prevFeatures.map(feature => 
        feature.id === featureId 
          ? { ...feature, enabled: !feature.enabled }
          : feature
      )
    );
  };

  // Сброс всех настроек
  const handleResetSettings = async () => {
    if (window.confirm('Вы уверены, что хотите сбросить все настройки к исходным?')) {
      setIsLoading(true);
      
      try {
        // Сбрасываем фичи
        setFeatures(DEFAULT_FEATURES);
        
        // Сбрасываем состояние расширения
        setIsExtensionEnabled(true);
        
        // Можно также очистить другие настройки
        await saveToStorage('lastReset', Date.now());
        
        // Показываем уведомление
        showNotification('Настройки сброшены');
      } catch (error) {
        console.error('Ошибка сброса настроек:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Открыть страницу настроек
  const handleOpenOptions = () => {
    if (chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      // Для разработки
      window.open('options.html', '_blank');
    }
  };

  // Показать уведомление
  const showNotification = (message: string) => {
    if (chrome.notifications?.create) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Мое расширение',
        message: message
      });
    } else {
      alert(message); // Fallback
    }
  };

  // Быстрые действия
  const quickActions: QuickAction[] = [
    {
      id: 'highlight',
      label: 'Подсветить ссылки',
      icon: '🔗',
      onClick: () => {
        if (tabInfo?.id) {
          chrome.tabs?.sendMessage?.(tabInfo.id, {
            type: 'HIGHLIGHT_LINKS'
          }, (response) => {
            console.log('Результат:', response);
          });
        } else {
          showNotification('Не удалось получить доступ к вкладке');
        }
      }
    },
    {
      id: 'analyze',
      label: 'Анализировать',
      icon: '🔍',
      onClick: async () => {
        setIsLoading(true);
        try {
          // Имитация анализа
          await new Promise(resolve => setTimeout(resolve, 1000));
          showNotification('Анализ завершен');
        } finally {
          setIsLoading(false);
        }
      }
    },
    {
      id: 'screenshot',
      label: 'Скриншот',
      icon: '📸',
      onClick: () => {
        if (chrome.tabs?.captureVisibleTab) {
          chrome.tabs.captureVisibleTab(
            { format: 'png' },
            (dataUrl) => {
              console.log('Скриншот сделан:', dataUrl);
              showNotification('Скриншот сохранен');
            }
          );
        } else {
          showNotification('Функция скриншота недоступна');
        }
      }
    }
  ];

  // Закрыть попап
  const handleClosePopup = () => {
    window.close();
  };

  // Подсчитать количество включенных фич
  const enabledFeaturesCount = features.filter(f => f.enabled).length;
  const totalFeaturesCount = features.length;

  return (
    <div className="popup-container">
      {/* Шапка */}
      <header className="popup-header">
        <div className="header-left">
          <h1 className="popup-title">
            <span className="title-icon">🚀</span>
            Мое расширение
          </h1>
          <div className="status-indicator">
            <span className={`status-dot ${isExtensionEnabled ? 'active' : 'inactive'}`}></span>
            <span className="status-text">
              {isExtensionEnabled ? 'Активно' : 'Выключено'}
            </span>
          </div>
        </div>
        
        <div className="header-right">
          <Toggle
            checked={isExtensionEnabled}
            onChange={setIsExtensionEnabled}
            size="small"
          />
        </div>
      </header>

      {/* Информация о текущей вкладке */}
      {tabInfo?.url && (
        <Card className="tab-info-card">
          <div className="tab-info-header">
            <span className="tab-info-label">Текущая страница:</span>
            {tabInfo.favIconUrl && (
              <img 
                src={tabInfo.favIconUrl} 
                alt="Favicon" 
                className="tab-favicon"
              />
            )}
          </div>
          
          <p className="tab-url">{tabInfo.url}</p>
          
          {tabInfo.title && (
            <p className="tab-title" title={tabInfo.title}>
              {tabInfo.title}
            </p>
          )}
        </Card>
      )}

      {/* Статистика */}
      <div className="stats-section">
        <div className="stat-item">
          <span className="stat-number">{enabledFeaturesCount}</span>
          <span className="stat-label">активных фич</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{totalFeaturesCount}</span>
          <span className="stat-label">всего фич</span>
        </div>
      </div>

      {/* Список фич */}
      <section className="features-section">
        <h2 className="section-title">Функции расширения</h2>
        
        <div className="features-list">
          {features.map(feature => (
            <Card 
              key={feature.id} 
              className={`feature-card ${feature.enabled ? 'enabled' : 'disabled'}`}
            >
              <div className="feature-content">
                <div className="feature-header">
                  <span className="feature-icon">{feature.icon}</span>
                  <div className="feature-text">
                    <h3 className="feature-name">{feature.name}</h3>
                    <p className="feature-description">{feature.description}</p>
                  </div>
                </div>
                
                <Toggle
                  checked={feature.enabled}
                  onChange={() => handleToggleFeature(feature.id)}
                  disabled={!isExtensionEnabled}
                />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Быстрые действия */}
      <section className="quick-actions-section">
        <h2 className="section-title">Быстрые действия</h2>
        
        <div className="quick-actions-grid">
          {quickActions.map(action => (
            <Button
              key={action.id}
              variant="secondary"
              onClick={action.onClick}
              disabled={!isExtensionEnabled || isLoading}
              className="quick-action-button"
            >
              <span className="action-icon">{action.icon}</span>
              <span className="action-label">{action.label}</span>
            </Button>
          ))}
        </div>
      </section>

      {/* Основные кнопки */}
      <div className="main-buttons">
        <Button
          variant="primary"
          onClick={handleOpenOptions}
          fullWidth
          className="options-button"
        >
          ⚙️ Настройки расширения
        </Button>
        
        <div className="secondary-buttons">
          <Button
            variant="outline"
            onClick={handleResetSettings}
            disabled={isLoading}
          >
            🔄 Сбросить
          </Button>
          
          <Button
            variant="outline"
            onClick={handleClosePopup}
          >
            ✕ Закрыть
          </Button>
        </div>
      </div>

      {/* Индикатор загрузки */}
      {(isLoading || tabLoading) && <LoadingSpinner />}
    </div>
  );
};

export default Popup;