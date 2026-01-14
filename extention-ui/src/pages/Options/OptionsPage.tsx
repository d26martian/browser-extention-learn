import React, { useState, useEffect } from 'react';
import Button from '../../shared/ui/Button/Button';
import Input from '../../shared/ui/Input/Input';
import Toggle from '../../shared/ui/Toggle/Toggle';
import Card from '../../shared/ui/Card/Card';
import LoadingSpinner from '../../shared/ui/LoadingSpinner/LoadingSpinner';
import { useChromeStorage } from '../../hooks/useChromeStorage';
import type { Settings } from '../../types';

// Настройки по умолчанию
const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  notifications: true,
  autoStart: true,
  language: 'ru',
  fontSize: 'medium',
  hotkeys: {},
};

const Options: React.FC = () => {
  // Настройки из хранилища
  const [settings, setSettings] = useChromeStorage<Settings>(
    'extensionSettings',
    DEFAULT_SETTINGS
  );

  // Состояние загрузки
  const [isLoading, setIsLoading] = useState(false);
  
  // Состояние сообщения
  const [message, setMessage] = useState<{
    text: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  // Показываем сообщение на время
  const showMessage = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  // Обработчик изменения настроек
  const handleSettingChange = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  // Сохранение настроек
  const handleSaveSettings = async () => {
    setIsLoading(true);
    
    try {
      // Имитация сохранения
      await new Promise(resolve => setTimeout(resolve, 1000));
      showMessage('Настройки сохранены успешно!', 'success');
    } catch (error) {
      showMessage('Ошибка при сохранении настроек', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Сброс настроек
  const handleResetSettings = () => {
    if (window.confirm('Вы уверены, что хотите сбросить все настройки к значениям по умолчанию?')) {
      setSettings(DEFAULT_SETTINGS);
      showMessage('Настройки сброшены', 'info');
    }
  };

  // Экспорт настроек
  const handleExportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'extension-settings.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showMessage('Настройки экспортированы', 'success');
  };

  // Импорт настроек
  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedSettings = JSON.parse(e.target?.result as string);
        setSettings(importedSettings);
        showMessage('Настройки импортированы', 'success');
      } catch (error) {
        showMessage('Ошибка при импорте файла', 'error');
      }
    };
    reader.readAsText(file);
    
    // Сбрасываем input
    event.target.value = '';
  };

  // Открыть документацию
  const handleOpenDocumentation = () => {
    window.open('https://example.com/docs', '_blank');
  };

  return (
    <div className="options-container">

      <header className="options-header">
        <h1 className="options-title">⚙️ Настройки расширения</h1>
        <p className="options-subtitle">Настройте расширение под свои нужды</p>
      </header>

      {message && (
        <div className={`message message-${message.type}`}>
          {message.text}
        </div>
      )}

      <Card className="settings-section">
        <h2 className="section-title">Основные настройки</h2>
        
        <div className="settings-grid">
          <Toggle
            label="Автозапуск"
            description="Запускать расширение при старте браузера"
            checked={settings.autoStart}
            onChange={(checked) => handleSettingChange('autoStart', checked)}
          />
          
          <Toggle
            label="Уведомления"
            description="Показывать уведомления от расширения"
            checked={settings.notifications}
            onChange={(checked) => handleSettingChange('notifications', checked)}
          />
        </div>
      </Card>

      <Card className="settings-section">
        <h2 className="section-title">Внешний вид</h2>
        
        <div className="settings-group">
          <div className="setting-item">
            <label className="setting-label">Тема оформления</label>
            <div className="setting-control">
              <select
                className="theme-select"
                value={settings.theme}
                onChange={(e) => handleSettingChange('theme', e.target.value as Settings['theme'])}
              >
                <option value="light">🌞 Светлая</option>
                <option value="dark">🌙 Темная</option>
                <option value="auto">🔄 Автоматически</option>
              </select>
            </div>
          </div>
          
          <div className="setting-item">
            <label className="setting-label">Размер шрифта</label>
            <div className="setting-control">
              <select
                className="font-size-select"
                value={settings.fontSize}
                onChange={(e) => handleSettingChange('fontSize', e.target.value as Settings['fontSize'])}
              >
                <option value="small">Маленький</option>
                <option value="medium">Средний</option>
                <option value="large">Большой</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      <Card className="settings-section">
        <h2 className="section-title">Язык</h2>
        
        <div className="settings-group">
          <div className="setting-item">
            <label className="setting-label">Язык интерфейса</label>
            <div className="setting-control">
              <select
                className="language-select"
                value={settings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
              >
                <option value="ru">🇷🇺 Русский</option>
                <option value="en">🇺🇸 English</option>
                <option value="de">🇩🇪 Deutsch</option>
                <option value="es">🇪🇸 Español</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      <Card className="settings-section">
        <h2 className="section-title">Управление данными</h2>
        
        <div className="data-management">
          <Button
            variant="outline"
            onClick={handleExportSettings}
            className="data-button"
          >
            📤 Экспорт настроек
          </Button>
          
          <label className="import-button">
            <input
              type="file"
              accept=".json"
              onChange={handleImportSettings}
              style={{ display: 'none' }}
            />
            <Button
              variant="outline"
              
              className="data-button"
            >
              📥 Импорт настроек
            </Button>
          </label>
          
          <Button
            variant="danger"
            onClick={handleResetSettings}
            className="data-button"
          >
            🗑️ Сбросить все
          </Button>
        </div>
      </Card>

      <Card className="info-section">
        <h2 className="section-title">Информация</h2>
        
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Версия расширения:</span>
            <span className="info-value">1.0.0</span>
          </div>
          
          <div className="info-item">
            <span className="info-label">ID расширения:</span>
            <span className="info-value">
              {chrome.runtime?.id || 'Не доступно'}
            </span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Последнее обновление:</span>
            <span className="info-value">
              {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </Card>

      <div className="options-actions">
        <Button
          variant="primary"
          onClick={handleSaveSettings}
          loading={isLoading}
          className="save-button"
        >
          💾 Сохранить изменения
        </Button>
        
        <Button
          variant="outline"
          onClick={handleOpenDocumentation}
          className="docs-button"
        >
          📚 Документация
        </Button>
      </div>

      {isLoading && <LoadingSpinner />}
    </div>
  );
};

export default Options;