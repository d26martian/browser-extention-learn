// Типы для сообщений
export interface ChromeMessage {
  type: string;
  data?: any;
  action?: string;
}

/**
 * Получить данные из Chrome Storage
 */
export async function getFromStorage<T>(key: string): Promise<T | null> {
  if (!chrome?.storage?.local) {
    console.warn('Chrome Storage API не доступна');
    return null;
  }

  return new Promise((resolve, reject) => {
    chrome.storage.local.get([key], (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(result[key] || null);
      }
    });
  });
}

/**
 * Сохранить данные в Chrome Storage
 */
export async function saveToStorage<T>(key: string, data: T): Promise<void> {
  if (!chrome?.storage?.local) {
    console.warn('Chrome Storage API не доступна');
    return;
  }

  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [key]: data }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

/**
 * Удалить данные из Chrome Storage
 */
export async function removeFromStorage(key: string): Promise<void> {
  if (!chrome?.storage?.local) {
    console.warn('Chrome Storage API не доступна');
    return;
  }

  return new Promise((resolve, reject) => {
    chrome.storage.local.remove([key], () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

/**
 * Очистить все данные в Chrome Storage
 */
export async function clearStorage(): Promise<void> {
  if (!chrome?.storage?.local) {
    console.warn('Chrome Storage API не доступна');
    return;
  }

  return new Promise((resolve, reject) => {
    chrome.storage.local.clear(() => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

/**
 * Получить все данные из Chrome Storage
 */
export async function getAllStorageData(): Promise<Record<string, any>> {
  if (!chrome?.storage?.local) {
    console.warn('Chrome Storage API не доступна');
    return {};
  }

  return new Promise((resolve, reject) => {
    chrome.storage.local.get(null, (items) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(items);
      }
    });
  });
}

/**
 * Отправить сообщение на активную вкладку
 */
export async function sendMessageToActiveTab(message: ChromeMessage): Promise<any> {
  if (!chrome?.tabs?.query || !chrome?.tabs?.sendMessage) {
    console.warn('Chrome Tabs API не доступна');
    return null;
  }

  try {
    const tabs = await new Promise<chrome.tabs.Tab[]>((resolve) => {
      chrome.tabs.query({ active: true, currentWindow: true }, resolve);
    });

    if (tabs[0]?.id) {
      return new Promise((resolve, reject) => {
        chrome.tabs.sendMessage(tabs[0].id!, message, (response) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(response);
          }
        });
      });
    }
  } catch (error) {
    console.error('Ошибка отправки сообщения:', error);
  }

  return null;
}