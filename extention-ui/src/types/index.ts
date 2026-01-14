// Типы для фич расширения
export interface Feature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  icon: string;
}

// Типы для настроек
export interface Settings {
  theme: 'light' | 'dark' | 'auto';
  notifications: boolean;
  autoStart: boolean;
  language: string;
  fontSize: 'small' | 'medium' | 'large';
  hotkeys: Record<string, string>;
}

// Типы для вкладки
export interface TabInfo {
  id?: number;
  url?: string;
  title?: string;
  favIconUrl?: string;
  status?: string;
  active?: boolean;
}

// Типы для сообщений
export interface ChromeMessage {
  type: string;
  data?: any;
  action?: string;
}

// Типы для хранилища
export interface StorageData {
  features: Feature[];
  settings: Settings;
  isEnabled: boolean;
  lastUsed?: number;
  usageStats?: {
    launchCount: number;
    featuresUsed: Record<string, number>;
    lastLaunch: number;
  };
}

// Типы для ошибок
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Типы для событий
export interface ExtensionEvent {
  type: 'feature_toggled' | 'settings_changed' | 'extension_enabled' | 'extension_disabled';
  timestamp: number;
  data?: any;
}

// Типы для пропсов компонентов
export interface BaseProps {
  className?: string;
  style?: React.CSSProperties;
  'data-testid'?: string;
}