// Основные типы расширения

// Сообщения между частями расширения
export interface Message {
  type: string;
  data?: any;
  timestamp?: number;
}

export interface MessageResponse {
  success: boolean;
  data?: any;
  error?: string;
}

// Состояние расширения
export interface ExtensionState {
  isEnabled: boolean;
  version: string;
  lastUpdated: number;
  installDate: number;
}

// Функции расширения
export interface Feature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  icon?: string;
  category?: string;
  permissions?: string[];
  settings?: Record<string, any>;
}

// Информация о вкладке
export interface TabInfo {
  id?: number;
  url?: string;
  title?: string;
  favIconUrl?: string;
  status?: string;
  active?: boolean;
  pinned?: boolean;
  incognito?: boolean;
  lastActive?: number;
}

// Статистика использования
export interface UsageStats {
  launchCount: number;
  featuresUsed: Record<string, number>;
  lastLaunch: number;
  totalTimeActive: number;
  pagesAnalyzed: number;
  adsBlocked: number;
  screenshotsTaken: number;
}

// Данные хранилища
export interface StorageData {
  extensionState?: ExtensionState;
  features?: Feature[];
  settings?: Settings;
  usageStats?: UsageStats;
  userPreferences?: Record<string, any>;
  cache?: Record<string, any>;
  backups?: Backup[];
  lastBackupTimestamp?: number;
}

// Резервная копия
export interface Backup {
  id: string;
  timestamp: number;
  data: StorageData;
  size: number;
}

// Ошибки
export interface ExtensionError {
  code: string;
  message: string;
  details?: any;
  timestamp: number;
  context?: string;
}

// События расширения
export interface ExtensionEvent {
  type: EventType;
  timestamp: number;
  data?: any;
  source?: string;
}

export type EventType =
  | 'extension_installed'
  | 'extension_updated'
  | 'extension_enabled'
  | 'extension_disabled'
  | 'feature_toggled'
  | 'settings_changed'
  | 'page_analyzed'
  | 'ad_blocked'
  | 'screenshot_taken'
  | 'error_occurred'
  | 'storage_cleared'
  | 'backup_created';

// Контекст выполнения
export interface ExecutionContext {
  tabId?: number;
  frameId?: number;
  url?: string;
  timestamp: number;
}

// Результаты анализа страницы
export interface PageAnalysis {
  url: string;
  title: string;
  timestamp: number;
  stats: {
    totalElements: number;
    images: number;
    links: number;
    scripts: number;
    stylesheets: number;
    iframes: number;
  };
  meta: Record<string, string>;
  performance: {
    loadTime: number;
    domReadyTime: number;
    firstPaint: number;
    firstContentfulPaint: number;
  };
  structure: {
    hasHeader: boolean;
    hasFooter: boolean;
    hasNavigation: boolean;
    hasMain: boolean;
    hasArticle: boolean;
    hasAside: boolean;
    headingLevels: Record<string, number>;
  };
  security: {
    hasSSL: boolean;
    hasMixedContent: boolean;
    hasTrackingScripts: boolean;
  };
}

// Конфигурация расширения
export interface ExtensionConfig {
  name: string;
  version: string;
  description: string;
  permissions: string[];
  hostPermissions: string[];
  contentScripts: ContentScriptConfig[];
  background: {
    serviceWorker: string;
    type: 'module';
  };
  action: {
    defaultTitle: string;
    defaultIcon: Record<string, string>;
    defaultPopup: string;
  };
  optionsPage: string;
  webAccessibleResources: {
    resources: string[];
    matches: string[];
  }[];
}

// Конфигурация content скрипта
export interface ContentScriptConfig {
  matches: string[];
  js: string[];
  css: string[];
  runAt: 'document_start' | 'document_end' | 'document_idle';
  allFrames: boolean;
  matchOriginAsFallback: boolean;
}

// Типы для стилей
export interface StyleConfig {
  darkMode: {
    enabled: boolean;
    intensity: number;
    preserveColors: boolean;
  };
  readerMode: {
    enabled: boolean;
    fontSize: number;
    lineHeight: number;
    maxWidth: number;
    fontFamily: string;
  };
  highlights: {
    links: boolean;
    buttons: boolean;
    inputs: boolean;
    color: string;
    intensity: number;
  };
}

// Типы для утилит
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type AsyncResult<T, E = Error> = Promise<Result<T, E>>;

export interface Result<T, E = Error> {
  success: boolean;
  data?: T;
  error?: E;
}

// Хелпер типы
export type ValueOf<T> = T[keyof T];
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Типы для событий DOM
export interface DOMEventHandlers {
  onClick?: (event: MouseEvent) => void;
  onChange?: (event: Event) => void;
  onInput?: (event: Event) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  onKeyUp?: (event: KeyboardEvent) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
  onSubmit?: (event: SubmitEvent) => void;
}

// Типы для API
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: number;
}

export interface APIConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
  retries: number;
  retryDelay: number;
}

// Базовый интерфейс настроек - все поля необязательные для гибкости
export interface BaseSettings {
  theme?: 'light' | 'dark' | 'auto';
  notifications?: boolean;
  autoStart?: boolean;
  language?: string;
  fontSize?: 'small' | 'medium' | 'large';
  hotkeys?: Record<string, string>;
  analytics?: boolean;
  caching?: boolean;
  backupFrequency?: 'daily' | 'weekly' | 'monthly' | 'never';
  privacy?: {
    thirdParty?: boolean;
    cookies?: boolean;
    tracking?: boolean;
  };
}

// Полный интерфейс настроек - все поля обязательные
export interface Settings extends Required<BaseSettings> {
  privacy: Required<Required<BaseSettings>['privacy']>;
}

// Альтернатива: интерфейс с обязательными полями и хелпер для дефолтных значений
export interface FullSettings {
  theme: 'light' | 'dark' | 'auto';
  notifications: boolean;
  autoStart: boolean;
  language: string;
  fontSize: 'small' | 'medium' | 'large';
  hotkeys: Record<string, string>;
  analytics: boolean;
  caching: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly' | 'never';
  privacy: {
    thirdParty: boolean;
    cookies: boolean;
    tracking: boolean;
  };
}

// Дефолтные настройки
export const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  notifications: true,
  autoStart: true,
  language: 'ru',
  fontSize: 'medium',
  hotkeys: {
    toggleExtension: 'Alt+Shift+E',
    takeScreenshot: 'Alt+Shift+S',
    toggleDarkMode: 'Alt+Shift+D'
  },
  analytics: true,
  caching: true,
  backupFrequency: 'weekly',
  privacy: {
    thirdParty: false,
    cookies: true,
    tracking: false
  }
};

// Хелпер для слияния с дефолтными значениями
export function mergeWithDefault(
  settings?: BaseSettings
): Settings {
  if (!settings) {
    return DEFAULT_SETTINGS;
  }

  return {
    theme: settings.theme ?? DEFAULT_SETTINGS.theme,
    notifications: settings.notifications ?? DEFAULT_SETTINGS.notifications,
    autoStart: settings.autoStart ?? DEFAULT_SETTINGS.autoStart,
    language: settings.language ?? DEFAULT_SETTINGS.language,
    fontSize: settings.fontSize ?? DEFAULT_SETTINGS.fontSize,
    hotkeys: {
      ...DEFAULT_SETTINGS.hotkeys,
      ...settings.hotkeys
    },
    analytics: settings.analytics ?? DEFAULT_SETTINGS.analytics,
    caching: settings.caching ?? DEFAULT_SETTINGS.caching,
    backupFrequency: settings.backupFrequency ?? DEFAULT_SETTINGS.backupFrequency,
    privacy: {
      thirdParty: settings.privacy?.thirdParty ?? DEFAULT_SETTINGS.privacy.thirdParty,
      cookies: settings.privacy?.cookies ?? DEFAULT_SETTINGS.privacy.cookies,
      tracking: settings.privacy?.tracking ?? DEFAULT_SETTINGS.privacy.tracking
    }
  };
}