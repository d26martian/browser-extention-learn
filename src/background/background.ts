// Типы для TypeScript
import { Message, TabInfo, Feature, Settings } from '../shared/types';

// Глобальное состояние расширения
interface ExtensionState {
  isEnabled: boolean;
  activeTabs: Map<number, TabInfo>;
  features: Feature[];
  settings: Settings;
}

class BackgroundService {
  private state: ExtensionState = {
    isEnabled: true,
    activeTabs: new Map(),
    features: [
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
      }
    ],
    settings: {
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
    }
  };

  constructor() {
    this.init();
  }

  // Инициализация расширения
  private async init(): Promise<void> {
    console.log('🚀 Фоновый скрипт расширения запущен');

    // Загрузка состояния из хранилища
    await this.loadState();
    
    // Установка слушателей событий
    this.setupListeners();
    
    // Периодические задачи
    this.startPeriodicTasks();
  }

  // Загрузка состояния из Chrome Storage
  private async loadState(): Promise<void> {
    try {
      const data = await chrome.storage.local.get([
        'isEnabled',
        'features',
        'settings'
      ]);

      this.state.isEnabled = data.isEnabled ?? true;
      this.state.features = data.features ?? this.state.features;
      this.state.settings = data.settings ?? this.state.settings;

      console.log('✅ Состояние загружено из хранилища');
    } catch (error) {
      console.error('❌ Ошибка загрузки состояния:', error);
    }
  }

  // Сохранение состояния в Chrome Storage
  private async saveState(): Promise<void> {
    try {
      await chrome.storage.local.set({
        isEnabled: this.state.isEnabled,
        features: this.state.features,
        settings: this.state.settings,
        lastUpdated: Date.now()
      });
    } catch (error) {
      console.error('Ошибка сохранения состояния:', error);
    }
  }

  // Настройка слушателей событий
  private setupListeners(): void {
    // Слушатель установки/обновления расширения
    chrome.runtime.onInstalled.addListener((details) => {
      console.log(`Расширение ${details.reason}:`, details);
      
      if (details.reason === 'install') {
        this.onFirstInstall();
      } else if (details.reason === 'update') {
        this.onUpdate(details.previousVersion);
      }
    });

    // Слушатель входящих сообщений
    chrome.runtime.onMessage.addListener(
      (message: Message, sender, sendResponse) => {
        return this.handleMessage(message, sender, sendResponse);
      }
    );

    // Слушатель изменения вкладок
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      this.handleTabUpdate(tabId, changeInfo, tab);
    });

    // Слушатель активации вкладки
    chrome.tabs.onActivated.addListener((activeInfo) => {
      this.handleTabActivated(activeInfo);
    });

    // Слушатель создания вкладки
    chrome.tabs.onCreated.addListener((tab) => {
      this.handleTabCreated(tab);
    });

    // Слушатель удаления вкладки
    chrome.tabs.onRemoved.addListener((tabId) => {
      this.handleTabRemoved(tabId);
    });

    // Слушатель нажатия на иконку расширения
    chrome.action.onClicked.addListener((tab) => {
      this.handleActionClick(tab);
    });

    // Слушатель горячих клавиш
    if (chrome.commands?.onCommand) {
      chrome.commands.onCommand.addListener((command) => {
        this.handleCommand(command);
      });
    }
  }

  // Обработчик сообщений
  private handleMessage(
    message: Message,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response?: any) => void
  ): boolean | void {
    console.log('📨 Получено сообщение:', message);

    // Обработка в зависимости от типа сообщения
    switch (message.type) {
      case 'GET_STATE':
        this.handleGetState(sender, sendResponse);
        return true; // Указываем, что ответ будет асинхронным

      case 'TOGGLE_EXTENSION':
        this.handleToggleExtension(message.data?.enabled, sendResponse);
        return true;

      case 'UPDATE_FEATURE':
        this.handleUpdateFeature(message.data?.featureId, message.data?.enabled, sendResponse);
        return true;

      case 'GET_TAB_INFO':
        this.handleGetTabInfo(sender.tab?.id, sendResponse);
        return true;

      case 'EXECUTE_ACTION':
        this.handleExecuteAction(message.data?.action, sender.tab?.id, sendResponse);
        return true;

      case 'OPEN_OPTIONS':
        chrome.runtime.openOptionsPage?.();
        sendResponse({ success: true });
        break;

      default:
        console.warn('Неизвестный тип сообщения:', message.type);
        sendResponse({ error: 'Unknown message type' });
    }
  }

  // Обработчик запроса состояния
  private handleGetState(
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: any) => void
  ): void {
    const response = {
      isEnabled: this.state.isEnabled,
      features: this.state.features,
      settings: this.state.settings,
      activeTabId: sender.tab?.id
    };
    sendResponse(response);
  }

  // Обработчик переключения расширения
  private async handleToggleExtension(
    enabled: boolean | undefined,
    sendResponse: (response: any) => void
  ): Promise<void> {
    this.state.isEnabled = enabled ?? !this.state.isEnabled;
    
    // Обновляем иконку расширения
    await this.updateExtensionIcon();
    
    // Отправляем сообщение всем content скриптам
    await this.broadcastToContentScripts({
      type: 'EXTENSION_TOGGLED',
      data: { enabled: this.state.isEnabled }
    });
    
    await this.saveState();
    sendResponse({ success: true, enabled: this.state.isEnabled });
  }

  // Обработчик обновления фичи
  private async handleUpdateFeature(
    featureId: string | undefined,
    enabled: boolean | undefined,
    sendResponse: (response: any) => void
  ): Promise<void> {
    if (!featureId) {
      sendResponse({ error: 'Feature ID is required' });
      return;
    }

    const featureIndex = this.state.features.findIndex(f => f.id === featureId);
    if (featureIndex !== -1) {
      this.state.features[featureIndex].enabled = enabled ?? !this.state.features[featureIndex].enabled;
      
      // Отправляем обновление content скриптам
      await this.broadcastToContentScripts({
        type: 'FEATURE_UPDATED',
        data: {
          featureId,
          enabled: this.state.features[featureIndex].enabled
        }
      });
      
      await this.saveState();
      sendResponse({ success: true });
    } else {
      sendResponse({ error: 'Feature not found' });
    }
  }

  // Обработчик запроса информации о вкладке
  private async handleGetTabInfo(
    tabId: number | undefined,
    sendResponse: (response: any) => void
  ): Promise<void> {
    if (!tabId) {
      sendResponse({ error: 'Tab ID is required' });
      return;
    }

    try {
      const tab = await chrome.tabs.get(tabId);
      const tabInfo = this.state.activeTabs.get(tabId);
      
      sendResponse({
        success: true,
        tab: {
          id: tab.id,
          url: tab.url,
          title: tab.title,
          favIconUrl: tab.favIconUrl
        },
        info: tabInfo
      });
    } catch (error) {
      sendResponse({ error: 'Failed to get tab info' });
    }
  }

  // Обработчик выполнения действия
  private async handleExecuteAction(
    action: string | undefined,
    tabId: number | undefined,
    sendResponse: (response: any) => void
  ): Promise<void> {
    if (!action || !tabId) {
      sendResponse({ error: 'Action and Tab ID are required' });
      return;
    }

    try {
      switch (action) {
        case 'screenshot':
          await this.takeScreenshot(tabId);
          break;

        case 'analyze':
          await this.analyzePage(tabId);
          break;

        case 'highlight':
          await this.highlightPage(tabId);
          break;

        default:
          sendResponse({ error: 'Unknown action' });
          return;
      }

      sendResponse({ success: true });
    } catch (error) {
      sendResponse({ error: 'Action failed' });
    }
  }

  // Сделать скриншот страницы
  private async takeScreenshot(tabId: number): Promise<void> {
    try {
      const screenshot = await chrome.tabs.captureVisibleTab({
        format: 'png'
      });

      // Сохраняем скриншот в хранилище
      await chrome.storage.local.set({
        lastScreenshot: {
          dataUrl: screenshot,
          timestamp: Date.now(),
          tabId
        }
      });

      // Показываем уведомление
      await this.showNotification({
        title: 'Скриншот сохранен',
        message: 'Скриншот текущей страницы был сохранен'
      });
    } catch (error) {
      console.error('Ошибка при создании скриншота:', error);
    }
  }

  // Анализ страницы
  private async analyzePage(tabId: number): Promise<void> {
    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'ANALYZE_PAGE'
      });
    } catch (error) {
      console.error('Ошибка при анализе страницы:', error);
    }
  }

  // Подсветка элементов страницы
  private async highlightPage(tabId: number): Promise<void> {
    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'HIGHLIGHT_ELEMENTS',
        data: { selector: 'p, a, h1, h2, h3' }
      });
    } catch (error) {
      console.error('Ошибка при подсветке страницы:', error);
    }
  }

  // Обновление иконки расширения
  private async updateExtensionIcon(): Promise<void> {
    const iconPath = this.state.isEnabled 
      ? '../public/icons/icon48.png' 
      : '../public/icons/icon48-disabled.png';

    try {
      await chrome.action.setIcon({
        path: {
          16: iconPath.replace('48', '16'),
          48: iconPath,
          128: iconPath.replace('48', '128')
        }
      });

      // Обновляем всплывающую подсказку
      await chrome.action.setTitle({
        title: this.state.isEnabled 
          ? 'Мое расширение (включено)'
          : 'Мое расширение (выключено)'
      });
    } catch (error) {
      console.error('Ошибка обновления иконки:', error);
    }
  }

  // Отправка сообщения всем content скриптам
  private async broadcastToContentScripts(message: Message): Promise<void> {
    try {
      const tabs = await chrome.tabs.query({});
      
      for (const tab of tabs) {
        if (tab.id) {
          try {
            await chrome.tabs.sendMessage(tab.id, message);
          } catch (error) {
            // Игнорируем ошибки для вкладок без content скрипта
          }
        }
      }
    } catch (error) {
      console.error('Ошибка при рассылке сообщений:', error);
    }
  }

  // Показать уведомление
  private async showNotification(options: {
    title: string;
    message: string;
    type?: 'basic' | 'image' | 'list' | 'progress';
  }): Promise<void> {
    if (!chrome.notifications?.create) return;

    try {
      await chrome.notifications.create({
        type: options.type || 'basic',
        iconUrl: '../public/icons/icon48.png',
        title: options.title,
        message: options.message,
        priority: 2
      });
    } catch (error) {
      console.error('Ошибка показа уведомления:', error);
    }
  }

  // Обработчик обновления вкладки
  private handleTabUpdate(
    tabId: number,
    changeInfo: chrome.tabs.TabChangeInfo,
    tab: chrome.tabs.Tab
  ): void {
    if (changeInfo.status === 'complete' && tab.url) {
      // Сохраняем информацию о вкладке
      this.state.activeTabs.set(tabId, {
        id: tabId,
        url: tab.url,
        title: tab.title,
        favIconUrl: tab.favIconUrl,
        lastActive: Date.now()
      });

      // Отправляем сообщение content скрипту, если расширение включено
      if (this.state.isEnabled && tab.url.startsWith('http')) {
        this.injectContentScriptIfNeeded(tabId);
      }
    }
  }

  // Обработчик активации вкладки
  private handleTabActivated(activeInfo: chrome.tabs.TabActiveInfo): void {
    // Можно добавить логику при активации вкладки
    console.log('Активирована вкладка:', activeInfo.tabId);
  }

  // Обработчик создания вкладки
  private handleTabCreated(tab: chrome.tabs.Tab): void {
    console.log('Создана новая вкладка:', tab.id);
  }

  // Обработчик удаления вкладки
  private handleTabRemoved(tabId: number): void {
    // Удаляем вкладку из активных
    this.state.activeTabs.delete(tabId);
    console.log('Удалена вкладка:', tabId);
  }

  // Обработчик клика по иконке расширения
  private handleActionClick(tab: chrome.tabs.Tab): void {
    console.log('Клик по иконке расширения на вкладке:', tab.id);
    
    // Можно добавить дополнительную логику при клике
    if (tab.id) {
      this.toggleExtensionOnTab(tab.id);
    }
  }

  // Обработчик горячих клавиш
  private handleCommand(command: string): void {
    console.log('Выполнена команда:', command);
    
    switch (command) {
      case 'toggle-extension':
        this.state.isEnabled = !this.state.isEnabled;
        this.updateExtensionIcon();
        break;
        
      case 'take-screenshot':
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0]?.id) {
            this.takeScreenshot(tabs[0].id);
          }
        });
        break;
    }
  }

  // Переключение расширения на конкретной вкладке
  private async toggleExtensionOnTab(tabId: number): Promise<void> {
    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'TOGGLE_ON_TAB',
        data: { enabled: this.state.isEnabled }
      });
    } catch (error) {
      console.error('Ошибка при переключении на вкладке:', error);
    }
  }

  // Инъекция content скрипта если нужно
  private injectContentScriptIfNeeded(tabId: number): void {
    // Эта функция может инжектить скрипт динамически если он еще не загружен
    // В нашем случае content скрипт загружается автоматически через manifest.json
  }

  // Первая установка расширения
  private onFirstInstall(): void {
    console.log('✨ Расширение установлено впервые');
    
    // Устанавливаем значения по умолчанию
    this.state.features = [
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
      }
    ];
    
    // Показываем приветственное уведомление
    this.showNotification({
      title: 'Добро пожаловать!',
      message: 'Расширение успешно установлено. Нажмите на иконку для настройки.',
      type: 'basic'
    });
    
    // Открываем страницу с инструкцией
    chrome.tabs.create({
      url: chrome.runtime.getURL('options/options.html#welcome')
    });
    
    this.saveState();
  }

  // Обновление расширения
  private onUpdate(previousVersion: string | undefined): void {
    console.log(`🔄 Расширение обновлено с версии ${previousVersion}`);
    
    this.showNotification({
      title: 'Обновление установлено',
      message: `Расширение обновлено до новой версии.`,
      type: 'basic'
    });
  }

  // Периодические задачи
  private startPeriodicTasks(): void {
    // Очистка старых данных каждые 24 часа
    setInterval(() => {
      this.cleanupOldData();
    }, 24 * 60 * 60 * 1000);

    // Проверка обновлений каждые 6 часов
    setInterval(() => {
      this.checkForUpdates();
    }, 6 * 60 * 60 * 1000);
  }

  // Очистка старых данных
  private cleanupOldData(): void {
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    
    // Очищаем старые вкладки
    for (const [tabId, tabInfo] of this.state.activeTabs.entries()) {
      if (tabInfo.lastActive && tabInfo.lastActive < oneWeekAgo) {
        this.state.activeTabs.delete(tabId);
      }
    }
    
    console.log('🧹 Выполнена очистка старых данных');
  }

  // Проверка обновлений
  private checkForUpdates(): void {
    // Здесь можно добавить логику проверки обновлений
    console.log('🔍 Проверка обновлений...');
  }

  // Получить текущее состояние
  public getState(): ExtensionState {
    return { ...this.state };
  }

  // Установить состояние
  public async setState(newState: Partial<ExtensionState>): Promise<void> {
    Object.assign(this.state, newState);
    await this.saveState();
  }
}

// Создаем экземпляр сервиса
const backgroundService = new BackgroundService();

// Экспортируем для тестов (если нужно)
export { backgroundService };

// Глобальные обработчики ошибок
window.addEventListener('error', (event) => {
  console.error('Глобальная ошибка в фоновом скрипте:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Необработанное отклонение промиса:', event.reason);
});