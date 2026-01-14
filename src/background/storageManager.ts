import { Settings, Feature, StorageData, BaseSettings, mergeWithDefault } from '../shared/types';

// Ключи хранилища
export const StorageKeys = {
  EXTENSION_ENABLED: 'isEnabled',
  FEATURES: 'features',
  SETTINGS: 'settings',
  STATISTICS: 'usageStats',
  LAST_UPDATED: 'lastUpdated',
  USER_DATA: 'userData',
  CACHE: 'cache'
} as const;

// Интерфейс статистики использования
interface UsageStatistics {
  launchCount: number;
  featuresUsed: Record<string, number>;
  lastLaunch: number;
  totalTimeActive: number;
}

// Менеджер хранилища
class StorageManager {
  private cache = new Map<string, any>();
  private cacheTTL = 5 * 60 * 1000; // 5 минут

  // Получить все данные
  async getAllData(): Promise<StorageData> {
    try {
      const data = await chrome.storage.local.get(null);
      return data as StorageData;
    } catch (error) {
      console.error('Ошибка получения всех данных:', error);
      return {};
    }
  }

  // Получить данные с кэшированием
  async getWithCache<T>(key: string, defaultValue?: T): Promise<T> {
    const cached = this.cache.get(key);

    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return cached.value;
    }

    try {
      const result = await chrome.storage.local.get([key]);
      const value = result[key] !== undefined ? result[key] : defaultValue;

      // Сохраняем в кэш
      this.cache.set(key, {
        value,
        timestamp: Date.now()
      });

      return value;
    } catch (error) {
      console.error(`Ошибка получения ключа ${key}:`, error);
      return defaultValue as T;
    }
  }

  // Сохранить данные
  async set<T>(key: string, value: T): Promise<void> {
    try {
      await chrome.storage.local.set({ [key]: value });

      // Обновляем кэш
      this.cache.set(key, {
        value,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error(`Ошибка сохранения ключа ${key}:`, error);
      throw error;
    }
  }

  // Сохранить несколько значений
  async setMultiple(data: Record<string, any>): Promise<void> {
    try {
      await chrome.storage.local.set(data);

      // Обновляем кэш
      Object.entries(data).forEach(([key, value]) => {
        this.cache.set(key, {
          value,
          timestamp: Date.now()
        });
      });
    } catch (error) {
      console.error('Ошибка сохранения нескольких значений:', error);
      throw error;
    }
  }

  // Удалить данные
  async remove(key: string): Promise<void> {
    try {
      await chrome.storage.local.remove([key]);
      this.cache.delete(key);
    } catch (error) {
      console.error(`Ошибка удаления ключа ${key}:`, error);
      throw error;
    }
  }

  // Очистить все данные
  async clear(): Promise<void> {
    try {
      await chrome.storage.local.clear();
      this.cache.clear();
    } catch (error) {
      console.error('Ошибка очистки хранилища:', error);
      throw error;
    }
  }

  // Получить размер хранилища
  async getStorageUsage(): Promise<{
    bytes: number;
    percent: number;
    quota: number;
  }> {
    try {
      const bytes = await chrome.storage.local.getBytesInUse();
      const quota = chrome.storage.local.QUOTA_BYTES;
      const percent = (bytes / quota) * 100;

      return { bytes, percent, quota };
    } catch (error) {
      console.error('Ошибка получения использования хранилища:', error);
      return { bytes: 0, percent: 0, quota: 0 };
    }
  }

  // Экспорт всех данных
  async exportData(): Promise<string> {
    try {
      const data = await this.getAllData();
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Ошибка экспорта данных:', error);
      throw error;
    }
  }

  // Импорт данных
  async importData(jsonString: string): Promise<void> {
    try {
      const data = JSON.parse(jsonString);

      // Валидация данных
      if (typeof data !== 'object' || data === null) {
        throw new Error('Некорректный формат данных');
      }

      await this.setMultiple(data);
    } catch (error) {
      console.error('Ошибка импорта данных:', error);
      throw error;
    }
  }

  // Обновить статистику использования
  async updateUsageStats(featureId?: string): Promise<void> {
    try {
      const stats = await this.getWithCache<UsageStatistics>(
        StorageKeys.STATISTICS,
        {
          launchCount: 0,
          featuresUsed: {},
          lastLaunch: 0,
          totalTimeActive: 0
        }
      );

      // Обновляем статистику
      stats.launchCount++;
      stats.lastLaunch = Date.now();

      if (featureId) {
        stats.featuresUsed[featureId] = (stats.featuresUsed[featureId] || 0) + 1;
      }

      await this.set(StorageKeys.STATISTICS, stats);
    } catch (error) {
      console.error('Ошибка обновления статистики:', error);
    }
  }

  // Получить настройки с дефолтными значениями
  async getSettings(): Promise<Settings> {
    const storedSettings = await this.getWithCache<BaseSettings>(
      StorageKeys.SETTINGS,
      {}
    );
    return mergeWithDefault(storedSettings);
  }

  // Сохранить настройки (принимает частичные настройки)
  async saveSettings(settings: Partial<BaseSettings>): Promise<void> {
    const currentSettings = await this.getWithCache<BaseSettings>(
      StorageKeys.SETTINGS,
      {}
    );

    // Глубокое слияние настроек
    const newSettings: BaseSettings = {
      ...currentSettings,
      ...settings,
      hotkeys: {
        ...currentSettings.hotkeys,
        ...settings.hotkeys
      },
      privacy: {
        ...currentSettings.privacy,
        ...settings.privacy
      }
    };

    await this.set(StorageKeys.SETTINGS, newSettings);
  }


  // Получить полные настройки (с дефолтами)
  async getFullSettings(): Promise<ReturnType<typeof mergeWithDefault>> {
    const storedSettings = await this.getWithCache<Settings>(StorageKeys.SETTINGS, {});
    return mergeWithDefault(storedSettings);
  }

  // Получить фичи
  async getFeatures(): Promise<Feature[]> {
    return this.getWithCache<Feature[]>(StorageKeys.FEATURES, []);
  }

  // Сохранить фичи
  async saveFeatures(features: Feature[]): Promise<void> {
    await this.set(StorageKeys.FEATURES, features);
  }

  // Обновить конкретную фичу
  async updateFeature(featureId: string, updates: Partial<Feature>): Promise<void> {
    const features = await this.getFeatures();
    const featureIndex = features.findIndex(f => f.id === featureId);

    if (featureIndex !== -1) {
      features[featureIndex] = { ...features[featureIndex], ...updates };
      await this.saveFeatures(features);
    }
  }

  // Получить состояние расширения
  async isExtensionEnabled(): Promise<boolean> {
    return this.getWithCache<boolean>(StorageKeys.EXTENSION_ENABLED, true);
  }

  // Установить состояние расширения
  async setExtensionEnabled(enabled: boolean): Promise<void> {
    await this.set(StorageKeys.EXTENSION_ENABLED, enabled);

    // Обновляем статистику
    if (enabled) {
      await this.updateUsageStats('extension_enabled');
    }
  }

  // Очистить кэш
  clearCache(): void {
    this.cache.clear();
  }

  // Очистить старые данные
  async cleanupOldData(daysToKeep: number = 30): Promise<void> {
    try {
      const data = await this.getAllData();
      const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);

      const keysToRemove: string[] = [];

      Object.entries(data).forEach(([key, value]) => {
        // Проверяем, есть ли у данных временная метка
        if (value && typeof value === 'object' && 'timestamp' in value) {
          if (value.timestamp < cutoffTime) {
            keysToRemove.push(key);
          }
        }
      });

      if (keysToRemove.length > 0) {
        await chrome.storage.local.remove(keysToRemove);
        console.log(`Удалено ${keysToRemove.length} устаревших записей`);
      }
    } catch (error) {
      console.error('Ошибка очистки старых данных:', error);
    }
  }
}

// Создаем экземпляр менеджера
export const storageManager = new StorageManager();

// Утилиты для работы с хранилищем
export const StorageUtils = {
  // Проверка поддержки хранилища
  isStorageAvailable(): boolean {
    return !!chrome.storage?.local;
  },

  // Создать резервную копию
  async createBackup(): Promise<{ data: string; timestamp: number }> {
    const data = await storageManager.exportData();
    return {
      data,
      timestamp: Date.now()
    };
  },

  // Восстановить из резервной копии
  async restoreBackup(backup: { data: string; timestamp: number }): Promise<void> {
    await storageManager.importData(backup.data);
  },

  // Получить информацию о хранилище
  async getStorageInfo(): Promise<{
    totalItems: number;
    usage: { bytes: number; percent: number; quota: number };
    lastBackup?: number;
  }> {
    const data = await storageManager.getAllData();
    const usage = await storageManager.getStorageUsage();

    return {
      totalItems: Object.keys(data).length,
      usage,
      lastBackup: data.lastBackupTimestamp
    };
  }
};