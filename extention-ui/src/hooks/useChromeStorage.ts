import { useState, useEffect, useCallback, useRef } from 'react';

// Типы
export type StorageType = 'local' | 'sync' | 'session';

// Интерфейс для возвращаемого значения хука
interface UseChromeStorageReturn<T> {
  value: T;
  setValue: (value: T | ((prev: T) => T)) => void;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Хук для работы с Chrome Storage API
 * 
 * @param key - Ключ в хранилище
 * @param initialValue - Начальное значение
 * @param storageType - Тип хранилища ('local', 'sync', 'session')
 * 
 * @returns [значение, функция установки, состояние загрузки, ошибка]
 */
export function useChromeStorage<T>(
  key: string,
  initialValue: T,
  storageType: StorageType = 'local'
): UseChromeStorageReturn<T> {
  const [value, setValue] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  // Реф для предотвращения утечек памяти
  const isMounted = useRef(true);

  // Получаем нужное хранилище
  const getStorage = useCallback(() => {
    if (!chrome?.storage) {
      return null;
    }
    
    switch (storageType) {
      case 'sync':
        return chrome.storage.sync;
      case 'session':
        return chrome.storage.session;
      default:
        return chrome.storage.local;
    }
  }, [storageType]);

  // Загружаем значение из хранилища
  useEffect(() => {
    const loadValue = async () => {
      const storage = getStorage();
      
      if (!storage) {
        console.warn('Chrome Storage API не доступна');
        setError(new Error('Chrome Storage API не доступна'));
        setIsLoading(false);
        return;
      }

      try {
        const result = await new Promise<T>((resolve, reject) => {
          storage.get([key], (items) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
            } else {
              const storedValue = items[key];
              
              // Если значение есть в хранилище, используем его
              // Иначе используем начальное значение
              resolve(storedValue !== undefined ? storedValue : initialValue);
            }
          });
        });

        if (isMounted.current) {
          setValue(result);
          setError(null);
        }
      } catch (err) {
        if (isMounted.current) {
          console.error(`Ошибка загрузки значения "${key}" из хранилища:`, err);
          setError(err as Error);
          setValue(initialValue);
        }
      } finally {
        if (isMounted.current) {
          setIsLoading(false);
        }
      }
    };

    loadValue();

    // Очистка при размонтировании
    return () => {
      isMounted.current = false;
    };
  }, [key, initialValue, getStorage]);

  // Слушаем изменения в хранилище
  useEffect(() => {
    const storage = getStorage();
    if (!storage) return;

    const handleStorageChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      if (areaName === storageType && changes[key] && isMounted.current) {
        setValue(changes[key].newValue);
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [key, storageType, getStorage]);

  // Функция для установки значения
  const setStorageValue = useCallback((newValue: T | ((prev: T) => T)) => {
    const storage = getStorage();
    
    if (!storage) {
      console.warn('Невозможно сохранить значение: Chrome Storage API не доступна');
      return;
    }

    setValue(prev => {
      // Вычисляем новое значение
      const valueToStore = 
        typeof newValue === 'function' 
          ? (newValue as (prev: T) => T)(prev)
          : newValue;

      // Сохраняем в хранилище асинхронно
      storage.set({ [key]: valueToStore }, () => {
        if (chrome.runtime.lastError && isMounted.current) {
          console.error(`Ошибка сохранения значения "${key}" в хранилище:`, chrome.runtime.lastError);
          setError(new Error(chrome.runtime.lastError.message));
        } else if (isMounted.current) {
          setError(null);
        }
      });

      return valueToStore;
    });
  }, [key, getStorage]);

  return {
    value,
    setValue: setStorageValue,
    isLoading,
    error
  };
}