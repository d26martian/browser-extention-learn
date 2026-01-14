import { useState, useEffect, useCallback } from 'react';

// Интерфейс для информации о вкладке
export interface TabInfo {
  id?: number;
  url?: string;
  title?: string;
  favIconUrl?: string;
  status?: string;
  active?: boolean;
}

// Интерфейс возвращаемого значения
interface UseActiveTabReturn {
  tabInfo: TabInfo;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

/**
 * Хук для получения информации об активной вкладке
 */
export function useActiveTab(): UseActiveTabReturn {
  const [tabInfo, setTabInfo] = useState<TabInfo>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Функция для получения информации о вкладке
  const fetchActiveTab = useCallback(async (): Promise<void> => {
    // Проверяем доступность Chrome API
    if (!chrome?.tabs?.query) {
      setError('Chrome Tabs API не доступна');
      setIsLoading(false);
      return;
    }

    try {
      const tabs = await new Promise<chrome.tabs.Tab[]>((resolve, reject) => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(tabs);
          }
        });
      });

      if (tabs && tabs.length > 0) {
        const tab = tabs[0];
        setTabInfo({
          id: tab.id,
          url: tab.url,
          title: tab.title,
          favIconUrl: tab.favIconUrl,
          status: tab.status,
          active: tab.active,
        });
        setError(null);
      } else {
        setError('Не удалось найти активную вкладку');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
      console.error('Ошибка получения активной вкладки:', errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Загружаем информацию при монтировании
  useEffect(() => {
    fetchActiveTab();
  }, [fetchActiveTab]);

  // Функция для обновления информации
  const refresh = useCallback(async () => {
    setIsLoading(true);
    await fetchActiveTab();
  }, [fetchActiveTab]);

  return {
    tabInfo,
    isLoading,
    error,
    refresh
  };
}