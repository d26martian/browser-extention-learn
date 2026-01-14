// Константы расширения

// Версия и информация
export const EXTENSION_INFO = {
  NAME: 'Мое расширение',
  VERSION: '1.0.0',
  DESCRIPTION: 'Мощное расширение для улучшения вашего браузинга',
  AUTHOR: 'Разработчик расширения',
  HOMEPAGE: 'https://example.com'
} as const;

// Ключи хранилища
export const STORAGE_KEYS = {
  // Состояние
  EXTENSION_ENABLED: 'isEnabled',
  EXTENSION_VERSION: 'version',
  
  // Настройки
  SETTINGS: 'settings',
  FEATURES: 'features',
  THEME: 'theme',
  
  // Данные
  USAGE_STATS: 'usageStats',
  USER_PREFERENCES: 'userPreferences',
  CACHE: 'cache',
  BACKUPS: 'backups',
  
  // Временные
  SESSION: 'session',
  TEMP_DATA: 'tempData',
  
  // Системные
  LAST_UPDATED: 'lastUpdated',
  INSTALL_DATE: 'installDate',
  ERROR_LOG: 'errorLog'
} as const;

// Типы сообщений
export const MESSAGE_TYPES = {
  // Состояние
  GET_STATE: 'GET_STATE',
  UPDATE_STATE: 'UPDATE_STATE',
  TOGGLE_EXTENSION: 'TOGGLE_EXTENSION',
  
  // Настройки
  GET_SETTINGS: 'GET_SETTINGS',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  RESET_SETTINGS: 'RESET_SETTINGS',
  
  // Функции
  GET_FEATURES: 'GET_FEATURES',
  UPDATE_FEATURE: 'UPDATE_FEATURE',
  TOGGLE_FEATURE: 'TOGGLE_FEATURE',
  
  // Взаимодействие
  GET_TAB_INFO: 'GET_TAB_INFO',
  EXECUTE_ACTION: 'EXECUTE_ACTION',
  ANALYZE_PAGE: 'ANALYZE_PAGE',
  HIGHLIGHT_ELEMENTS: 'HIGHLIGHT_ELEMENTS',
  TAKE_SCREENSHOT: 'TAKE_SCREENSHOT',
  
  // Данные
  GET_STATS: 'GET_STATS',
  CLEAR_DATA: 'CLEAR_DATA',
  EXPORT_DATA: 'EXPORT_DATA',
  IMPORT_DATA: 'IMPORT_DATA',
  
  // Уведомления
  SHOW_NOTIFICATION: 'SHOW_NOTIFICATION',
  HIDE_NOTIFICATION: 'HIDE_NOTIFICATION',
  
  // Системные
  PING: 'PING',
  LOG: 'LOG',
  ERROR: 'ERROR'
} as const;

// Действия
export const ACTIONS = {
  // Основные
  HIGHLIGHT: 'highlight',
  ANALYZE: 'analyze',
  SCREENSHOT: 'screenshot',
  READER_MODE: 'reader_mode',
  
  // Режимы
  DARK_MODE: 'dark_mode',
  NIGHT_MODE: 'night_mode',
  AD_BLOCK: 'ad_block',
  
  // Утилиты
  CLEANUP: 'cleanup',
  OPTIMIZE: 'optimize',
  BACKUP: 'backup',
  RESTORE: 'restore'
} as const;

// Функции расширения
export const FEATURES = {
  DARK_MODE: {
    id: 'darkMode',
    name: 'Темная тема',
    description: 'Включает темный режим на страницах',
    icon: '🌙',
    category: 'appearance'
  },
  AD_BLOCK: {
    id: 'adBlock',
    name: 'Блокировка рекламы',
    description: 'Блокирует рекламные объявления',
    icon: '🚫',
    category: 'privacy'
  },
  READER_MODE: {
    id: 'readerMode',
    name: 'Режим чтения',
    description: 'Упрощает страницы для удобного чтения',
    icon: '📖',
    category: 'productivity'
  },
  NIGHT_MODE: {
    id: 'nightMode',
    name: 'Ночной режим',
    description: 'Защищает глаза в темное время суток',
    icon: '🌃',
    category: 'accessibility'
  },
  HIGHLIGHT_LINKS: {
    id: 'highlightLinks',
    name: 'Подсветка ссылок',
    description: 'Выделяет внешние и внутренние ссылки',
    icon: '🔗',
    category: 'accessibility'
  },
  CONTRAST_MODE: {
    id: 'contrastMode',
    name: 'Режим контрастности',
    description: 'Увеличивает контрастность текста',
    icon: '👁️',
    category: 'accessibility'
  }
} as const;

// Настройки по умолчанию
export const DEFAULT_SETTINGS = {
  theme: 'auto',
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
} as const;

// Темы
export const THEMES = {
  LIGHT: {
    id: 'light',
    name: 'Светлая',
    colors: {
      primary: '#1890ff',
      background: '#ffffff',
      surface: '#f5f5f5',
      text: '#333333',
      border: '#e8e8e8'
    }
  },
  DARK: {
    id: 'dark',
    name: 'Темная',
    colors: {
      primary: '#1890ff',
      background: '#1a1a1a',
      surface: '#2d2d2d',
      text: '#f0f0f0',
      border: '#444444'
    }
  },
  AUTO: {
    id: 'auto',
    name: 'Авто',
    colors: {}
  }
} as const;

// Ошибки
export const ERROR_CODES = {
  // Общие
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  NOT_IMPLEMENTED: 'NOT_IMPLEMENTED',
  INVALID_ARGUMENT: 'INVALID_ARGUMENT',
  
  // Хранилище
  STORAGE_ERROR: 'STORAGE_ERROR',
  STORAGE_QUOTA_EXCEEDED: 'STORAGE_QUOTA_EXCEEDED',
  STORAGE_NOT_AVAILABLE: 'STORAGE_NOT_AVAILABLE',
  
  // Сообщения
  MESSAGE_ERROR: 'MESSAGE_ERROR',
  INVALID_MESSAGE_TYPE: 'INVALID_MESSAGE_TYPE',
  MESSAGE_TIMEOUT: 'MESSAGE_TIMEOUT',
  
  // API
  API_ERROR: 'API_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  
  // Разрешения
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  PERMISSION_REQUIRED: 'PERMISSION_REQUIRED',
  
  // Контекст
  INVALID_CONTEXT: 'INVALID_CONTEXT',
  TAB_NOT_FOUND: 'TAB_NOT_FOUND'
} as const;

// Лимиты
export const LIMITS = {
  STORAGE_QUOTA: 5 * 1024 * 1024, // 5MB
  CACHE_SIZE: 1024 * 1024, // 1MB
  BACKUP_COUNT: 10,
  LOG_ENTRIES: 1000,
  ERROR_LOG_ENTRIES: 100
} as const;

// Время
export const TIMING = {
  MESSAGE_TIMEOUT: 5000, // 5 секунд
  NOTIFICATION_DURATION: 5000, // 5 секунд
  CACHE_TTL: 5 * 60 * 1000, // 5 минут
  CLEANUP_INTERVAL: 24 * 60 * 60 * 1000, // 24 часа
  BACKUP_INTERVAL: 7 * 24 * 60 * 60 * 1000 // 7 дней
} as const;

// Селекторы для контент-скриптов
export const SELECTORS = {
  ADS: [
    '[class*="ad"]',
    '[id*="ad"]',
    '[class*="banner"]',
    '[id*="banner"]',
    'iframe[src*="ads"]',
    'ins.adsbygoogle',
    '.ad-container',
    '.ad-wrapper'
  ],
  TRACKERS: [
    'script[src*="google-analytics"]',
    'script[src*="facebook"]',
    'script[src*="twitter"]',
    'img[src*="tracking"]'
  ],
  SOCIAL: [
    '.share-buttons',
    '.social-widget',
    '.like-button',
    '.share-button'
  ],
  POPUPS: [
    '.popup',
    '.modal',
    '.overlay',
    '[role="dialog"]'
  ]
} as const;

// Регулярные выражения
export const REGEX = {
  URL: /^(https?|chrome):\/\/[^\s$.?#].[^\s]*$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  DOMAIN: /^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n]+)/,
  IP_ADDRESS: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/
} as const;

// Константы для стилей
export const STYLES = {
  Z_INDEX: {
    NOTIFICATION: 999999,
    MODAL: 999998,
    TOOLTIP: 999997,
    PANEL: 999996
  },
  ANIMATION: {
    DURATION: {
      FAST: '150ms',
      NORMAL: '300ms',
      SLOW: '500ms'
    },
    TIMING: {
      EASE: 'ease',
      EASE_IN: 'ease-in',
      EASE_OUT: 'ease-out',
      EASE_IN_OUT: 'ease-in-out'
    }
  },
  SHADOWS: {
    SMALL: '0 1px 3px rgba(0,0,0,0.12)',
    MEDIUM: '0 4px 6px rgba(0,0,0,0.1)',
    LARGE: '0 10px 25px rgba(0,0,0,0.15)'
  },
  BORDER_RADIUS: {
    SMALL: '4px',
    MEDIUM: '8px',
    LARGE: '12px',
    CIRCLE: '50%'
  }
} as const;

// Константы для API
export const API = {
  ENDPOINTS: {
    UPDATE_CHECK: 'https://api.example.com/update',
    FEEDBACK: 'https://api.example.com/feedback',
    ANALYTICS: 'https://api.example.com/analytics'
  },
  HEADERS: {
    'Content-Type': 'application/json',
    'User-Agent': 'Chrome Extension/1.0.0'
  },
  TIMEOUT: 10000
} as const;

// Константы для локализации
export const LANGUAGES = {
  RU: {
    code: 'ru',
    name: 'Русский',
    nativeName: 'Русский'
  },
  EN: {
    code: 'en',
    name: 'English',
    nativeName: 'English'
  },
  ES: {
    code: 'es',
    name: 'Español',
    nativeName: 'Español'
  },
  DE: {
    code: 'de',
    name: 'Deutsch',
    nativeName: 'Deutsch'
  }
} as const;

// Экспорт всех констант
export default {
  EXTENSION_INFO,
  STORAGE_KEYS,
  MESSAGE_TYPES,
  ACTIONS,
  FEATURES,
  DEFAULT_SETTINGS,
  THEMES,
  ERROR_CODES,
  LIMITS,
  TIMING,
  SELECTORS,
  REGEX,
  STYLES,
  API,
  LANGUAGES
};