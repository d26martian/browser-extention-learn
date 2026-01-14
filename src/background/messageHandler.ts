import { Message, MessageResponse } from '../shared/types';

// Типы обработчиков
type MessageHandler = (
  message: Message,
  sender: chrome.runtime.MessageSender
) => Promise<MessageResponse> | MessageResponse;

// Реестр обработчиков
const messageHandlers = new Map<string, MessageHandler>();

// Регистрация обработчика
export function registerMessageHandler(
  messageType: string,
  handler: MessageHandler
): void {
  if (messageHandlers.has(messageType)) {
    console.warn(`Обработчик для типа сообщения "${messageType}" уже зарегистрирован`);
  }
  messageHandlers.set(messageType, handler);
}

// Удаление обработчика
export function unregisterMessageHandler(messageType: string): void {
  messageHandlers.delete(messageType);
}

// Основной обработчик сообщений
export async function handleMessage(
  message: Message,
  sender: chrome.runtime.MessageSender
): Promise<MessageResponse> {
  console.log('📨 Обработка сообщения:', message);

  const handler = messageHandlers.get(message.type);
  
  if (!handler) {
    console.warn(`Не найден обработчик для типа сообщения: ${message.type}`);
    return {
      success: false,
      error: `Неизвестный тип сообщения: ${message.type}`
    };
  }

  try {
    // Выполняем обработчик
    const response = await handler(message, sender);
    
    // Логируем успешный ответ
    if (response.success) {
      console.log(`✅ Сообщение ${message.type} обработано успешно`);
    } else {
      console.warn(`⚠️ Сообщение ${message.type} обработано с ошибкой:`, response.error);
    }
    
    return response;
  } catch (error) {
    console.error(`❌ Ошибка при обработке сообщения ${message.type}:`, error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Неизвестная ошибка'
    };
  }
}

// Регистрируем стандартные обработчики
export function registerDefaultHandlers(): void {
  // Обработчик проверки состояния
  registerMessageHandler('PING', async () => ({
    success: true,
    data: { pong: Date.now() }
  }));

  // Обработчик получения статистики
  registerMessageHandler('GET_STATS', async () => {
    const stats = await chrome.storage.local.get(['usageStats', 'lastUpdated']);
    return {
      success: true,
      data: stats
    };
  });

  // Обработчик очистки данных
  registerMessageHandler('CLEAR_DATA', async (message) => {
    const { confirm } = message.data || {};
    
    if (!confirm) {
      return {
        success: false,
        error: 'Требуется подтверждение'
      };
    }

    try {
      await chrome.storage.local.clear();
      return {
        success: true,
        data: { cleared: true }
      };
    } catch (error) {
      return {
        success: false,
        error: 'Не удалось очистить данные'
      };
    }
  });

  // Обработчик проверки доступности функции
  registerMessageHandler('CHECK_FEATURE', async (message) => {
    const { feature } = message.data || {};
    
    if (!feature) {
      return {
        success: false,
        error: 'Не указана функция для проверки'
      };
    }

    // Проверяем, доступна ли функция в текущем контексте
    const isAvailable = typeof (chrome as any)[feature] !== 'undefined';
    
    return {
      success: true,
      data: { available: isAvailable, feature }
    };
  });

  // Обработчик логирования
  registerMessageHandler('LOG', async (message) => {
    const { level, message: logMessage, data } = message.data || {};
    
    const logLevel = level || 'info';
    const logData = data ? ` ${JSON.stringify(data)}` : '';
    
    switch (logLevel) {
      case 'error':
        console.error(`[EXTENSION] ${logMessage}${logData}`);
        break;
      case 'warn':
        console.warn(`[EXTENSION] ${logMessage}${logData}`);
        break;
      case 'info':
        console.info(`[EXTENSION] ${logMessage}${logData}`);
        break;
      default:
        console.log(`[EXTENSION] ${logMessage}${logData}`);
    }
    
    return { success: true };
  });

  // Обработчик получения информации о системе
  registerMessageHandler('GET_SYSTEM_INFO', async () => {
    const info = {
      platform: navigator.platform,
      userAgent: navigator.userAgent,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screen: {
        width: screen.width,
        height: screen.height,
        colorDepth: screen.colorDepth
      },
      memory: (performance as any).memory,
      cores: navigator.hardwareConcurrency
    };
    
    return {
      success: true,
      data: info
    };
  });
}

// Инициализация обработчиков сообщений
export function initMessageHandler(): void {
  // Регистрируем обработчик сообщений в runtime
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // Обрабатываем сообщение асинхронно
    handleMessage(message, sender)
      .then(sendResponse)
      .catch(error => {
        console.error('Ошибка в обработчике сообщений:', error);
        sendResponse({
          success: false,
          error: 'Internal server error'
        });
      });
    
    // Возвращаем true для асинхронного ответа
    return true;
  });

  // Регистрируем стандартные обработчики
  registerDefaultHandlers();
  
  console.log('✅ Обработчик сообщений инициализирован');
}