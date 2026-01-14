// Типы для TypeScript
import { Message, Feature } from '../shared/types';

// Состояние content скрипта
interface ContentScriptState {
  isActive: boolean;
  pageUrl: string;
  injectedFeatures: Set<string>;
  observer: MutationObserver | null;
}

class ContentScript {
  private state: ContentScriptState = {
    isActive: false,
    pageUrl: window.location.href,
    injectedFeatures: new Set(),
    observer: null
  };

  // Стили для инъекции
  private styles = `
    .extension-highlight {
      background-color: rgba(255, 255, 0, 0.3) !important;
      outline: 2px solid #ff9900 !important;
      transition: all 0.3s ease;
    }
    
    .extension-dark-mode {
      filter: invert(1) hue-rotate(180deg);
      background-color: #1a1a1a;
    }
    
    .extension-reader-mode {
      max-width: 800px !important;
      margin: 0 auto !important;
      font-family: 'Georgia', serif !important;
      line-height: 1.6 !important;
      font-size: 18px !important;
      background-color: #f9f9f9 !important;
      padding: 20px !important;
    }
    
    .extension-ad-hidden {
      display: none !important;
    }
    
    .extension-element-info {
      position: fixed;
      bottom: 10px;
      right: 10px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 10px;
      border-radius: 5px;
      z-index: 99999;
      font-size: 12px;
    }
  `;

  constructor() {
    this.init();
  }

  // Инициализация
  private async init(): Promise<void> {
    console.log('🎨 Контент-скрипт загружен для:', this.state.pageUrl);

    // Загружаем состояние из фонового скрипта
    await this.loadState();
    
    // Настраиваем слушатели
    this.setupListeners();
    
    // Начинаем наблюдение за DOM
    this.startDOMObservation();
    
    // Применяем активные фичи
    await this.applyActiveFeatures();
  }

  // Загрузка состояния
  private async loadState(): Promise<void> {
    try {
      const response = await this.sendMessageToBackground({
        type: 'GET_STATE'
      });

      if (response.success) {
        this.state.isActive = response.data.isEnabled;
        
        // Если расширение активно, применяем настройки
        if (this.state.isActive) {
          await this.processFeatures(response.data.features);
        }
      }
    } catch (error) {
      console.error('Ошибка загрузки состояния:', error);
    }
  }

  // Настройка слушателей
  private setupListeners(): void {
    // Слушатель сообщений от фонового скрипта
    chrome.runtime.onMessage.addListener(
      (message: Message, sender, sendResponse) => {
        return this.handleRuntimeMessage(message, sender, sendResponse);
      }
    );

    // Слушатель событий страницы
    window.addEventListener('DOMContentLoaded', () => {
      this.onDOMContentLoaded();
    });

    window.addEventListener('load', () => {
      this.onPageLoad();
    });

    window.addEventListener('beforeunload', () => {
      this.onPageUnload();
    });

    // Слушатель кликов для отслеживания взаимодействий
    document.addEventListener('click', (event) => {
      this.handleDocumentClick(event);
    }, { capture: true });

    // Слушатель изменения размера окна
    window.addEventListener('resize', () => {
      this.handleWindowResize();
    });

    // Слушатель прокрутки
    window.addEventListener('scroll', () => {
      this.handleScroll();
    }, { passive: true });
  }

  // Обработчик сообщений от runtime
  private handleRuntimeMessage(
    message: Message,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response?: any) => void
  ): boolean | void {
    console.log('📨 Контент-скрипт получил сообщение:', message);

    switch (message.type) {
      case 'EXTENSION_TOGGLED':
        this.handleExtensionToggled(message.data?.enabled);
        sendResponse({ success: true });
        break;

      case 'FEATURE_UPDATED':
        this.handleFeatureUpdated(message.data?.featureId, message.data?.enabled);
        sendResponse({ success: true });
        break;

      case 'ANALYZE_PAGE':
        this.analyzePage().then(result => {
          sendResponse({ success: true, data: result });
        });
        return true;

      case 'HIGHLIGHT_ELEMENTS':
        this.highlightElements(message.data?.selector).then(result => {
          sendResponse({ success: true, data: result });
        });
        return true;

      case 'TOGGLE_ON_TAB':
        this.toggleOnTab(message.data?.enabled);
        sendResponse({ success: true });
        break;

      case 'GET_PAGE_INFO':
        this.getPageInfo().then(info => {
          sendResponse({ success: true, data: info });
        });
        return true;

      default:
        console.warn('Неизвестный тип сообщения:', message.type);
        sendResponse({ success: false, error: 'Unknown message type' });
    }
  }

  // Начать наблюдение за DOM
  private startDOMObservation(): void {
    if (!this.state.isActive) return;

    // Создаем наблюдатель за изменениями DOM
    this.state.observer = new MutationObserver((mutations) => {
      this.handleDOMChanges(mutations);
    });

    // Начинаем наблюдение
    this.state.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'src', 'href']
    });

    console.log('👀 Наблюдение за DOM начато');
  }

  // Остановить наблюдение за DOM
  private stopDOMObservation(): void {
    if (this.state.observer) {
      this.state.observer.disconnect();
      this.state.observer = null;
      console.log('👀 Наблюдение за DOM остановлено');
    }
  }

  // Обработчик изменений DOM
  private handleDOMChanges(mutations: MutationRecord[]): void {
    if (!this.state.isActive) return;

    mutations.forEach(mutation => {
      // Обрабатываем добавленные узлы
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        this.handleAddedNodes(mutation.addedNodes);
      }

      // Обрабатываем изменения атрибутов
      if (mutation.type === 'attributes' && mutation.target instanceof HTMLElement) {
        this.handleAttributeChange(mutation.target, mutation.attributeName);
      }
    });
  }

  // Обработчик добавленных узлов
  private handleAddedNodes(nodes: NodeList): void {
    nodes.forEach(node => {
      if (node instanceof HTMLElement) {
        // Применяем активные фичи к новым элементам
        this.applyFeaturesToElement(node);
        
        // Проверяем на рекламу
        this.checkForAds(node);
      }
    });
  }

  // Обработчик изменения атрибутов
  private handleAttributeChange(element: HTMLElement, attributeName: string | null): void {
    // Можно добавить логику реакции на изменения атрибутов
    if (attributeName === 'class' && this.state.injectedFeatures.has('darkMode')) {
      this.applyDarkModeToElement(element);
    }
  }

  // DOM загружен
  private onDOMContentLoaded(): void {
    console.log('📄 DOM загружен');
    
    // Вставляем стили расширения
    this.injectStyles();
    
    // Применяем базовые стили
    this.applyBaseStyles();
  }

  // Страница загружена
  private onPageLoad(): void {
    console.log('✅ Страница полностью загружена');
    
    // Отправляем статистику
    this.sendPageLoadedStats();
  }

  // Страница выгружается
  private onPageUnload(): void {
    console.log('👋 Контент-скрипт выгружается');
    
    // Останавливаем наблюдение
    this.stopDOMObservation();
    
    // Отправляем статистику
    this.sendPageUnloadStats();
  }

  // Обработчик кликов
  private handleDocumentClick(event: MouseEvent): void {
    if (!this.state.isActive) return;

    // Можно добавить логику обработки кликов
    const target = event.target as HTMLElement;
    
    // Отслеживание кликов для статистики
    this.trackClick(target);
  }

  // Обработчик изменения размера окна
  private handleWindowResize(): void {
    // Можно адаптировать стили под новый размер окна
    if (this.state.injectedFeatures.has('readerMode')) {
      this.adjustReaderModeLayout();
    }
  }

  // Обработчик прокрутки
  private handleScroll(): void {
    // Можно добавить логику, реагирующую на прокрутку
    this.handleScrollPosition();
  }

  // Применение активных фич
  private async applyActiveFeatures(): Promise<void> {
    if (!this.state.isActive) return;

    try {
      const response = await this.sendMessageToBackground({
        type: 'GET_STATE'
      });

      if (response.success && response.data.features) {
        await this.processFeatures(response.data.features);
      }
    } catch (error) {
      console.error('Ошибка применения фич:', error);
    }
  }

  // Обработка фич
  private async processFeatures(features: Feature[]): Promise<void> {
    for (const feature of features) {
      if (feature.enabled && !this.state.injectedFeatures.has(feature.id)) {
        await this.applyFeature(feature);
      } else if (!feature.enabled && this.state.injectedFeatures.has(feature.id)) {
        await this.removeFeature(feature.id);
      }
    }
  }

  // Применить фичу
  private async applyFeature(feature: Feature): Promise<void> {
    console.log(`Применение фичи: ${feature.name}`);
    
    switch (feature.id) {
      case 'darkMode':
        await this.enableDarkMode();
        break;
        
      case 'adBlock':
        await this.enableAdBlock();
        break;
        
      case 'readerMode':
        await this.enableReaderMode();
        break;
        
      case 'nightMode':
        await this.enableNightMode();
        break;
    }
    
    this.state.injectedFeatures.add(feature.id);
  }

  // Удалить фичу
  private async removeFeature(featureId: string): Promise<void> {
    console.log(`Удаление фичи: ${featureId}`);
    
    switch (featureId) {
      case 'darkMode':
        this.disableDarkMode();
        break;
        
      case 'adBlock':
        this.disableAdBlock();
        break;
        
      case 'readerMode':
        this.disableReaderMode();
        break;
        
      case 'nightMode':
        this.disableNightMode();
        break;
    }
    
    this.state.injectedFeatures.delete(featureId);
  }

  // Включить темный режим
  private async enableDarkMode(): Promise<void> {
    document.documentElement.classList.add('extension-dark-mode');
    console.log('🌙 Темный режим включен');
  }

  // Выключить темный режим
  private disableDarkMode(): void {
    document.documentElement.classList.remove('extension-dark-mode');
    console.log('🌙 Темный режим выключен');
  }

  // Включить блокировку рекламы
  private async enableAdBlock(): Promise<void> {
    // Находим и скрываем рекламные элементы
    const adSelectors = [
      '[class*="ad"]',
      '[id*="ad"]',
      '[class*="banner"]',
      '[id*="banner"]',
      'iframe[src*="ads"]',
      'ins.adsbygoogle'
    ];
    
    adSelectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        if (element instanceof HTMLElement) {
          element.classList.add('extension-ad-hidden');
        }
      });
    });
    
    console.log('🚫 Блокировка рекламы включена');
  }

  // Выключить блокировку рекламы
  private disableAdBlock(): void {
    document.querySelectorAll('.extension-ad-hidden').forEach(element => {
      element.classList.remove('extension-ad-hidden');
    });
    
    console.log('🚫 Блокировка рекламы выключена');
  }

  // Включить режим чтения
  private async enableReaderMode(): Promise<void> {
    const mainContent = this.findMainContent();
    if (mainContent) {
      mainContent.classList.add('extension-reader-mode');
      console.log('📖 Режим чтения включен');
    }
  }

  // Выключить режим чтения
  private disableReaderMode(): void {
    document.querySelectorAll('.extension-reader-mode').forEach(element => {
      element.classList.remove('extension-reader-mode');
    });
    
    console.log('📖 Режим чтения выключен');
  }

  // Включить ночной режим
  private async enableNightMode(): Promise<void> {
    // Добавляем фильтр для уменьшения синего света
    const style = document.createElement('style');
    style.id = 'extension-night-mode';
    style.textContent = `
      body {
        filter: sepia(0.3) hue-rotate(180deg) !important;
      }
    `;
    document.head.appendChild(style);
    
    console.log('🌃 Ночной режим включен');
  }

  // Выключить ночной режим
  private disableNightMode(): void {
    const style = document.getElementById('extension-night-mode');
    if (style) {
      style.remove();
    }
    
    console.log('🌃 Ночной режим выключен');
  }

  // Найти основной контент страницы
  private findMainContent(): HTMLElement | null {
    const selectors = [
      'main',
      'article',
      '[role="main"]',
      '.content',
      '.main-content',
      '#content',
      '#main'
    ];
    
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element instanceof HTMLElement) {
        return element;
      }
    }
    
    // Если не нашли, берем body
    return document.body;
  }

  // Проверить элементы на рекламу
  private checkForAds(element: HTMLElement): void {
    if (!this.state.injectedFeatures.has('adBlock')) return;

    const adKeywords = ['ad', 'ads', 'banner', 'sponsor', 'реклама'];
    const elementText = element.textContent?.toLowerCase() || '';
    const elementClass = element.className.toLowerCase();
    const elementId = element.id.toLowerCase();

    const isAd = adKeywords.some(keyword => 
      elementText.includes(keyword) || 
      elementClass.includes(keyword) || 
      elementId.includes(keyword)
    );

    if (isAd) {
      element.classList.add('extension-ad-hidden');
    }
  }

  // Применить фичи к элементу
  private applyFeaturesToElement(element: HTMLElement): void {
    if (this.state.injectedFeatures.has('darkMode')) {
      this.applyDarkModeToElement(element);
    }
    
    if (this.state.injectedFeatures.has('adBlock')) {
      this.checkForAds(element);
    }
  }

  // Применить темный режим к элементу
  private applyDarkModeToElement(element: HTMLElement): void {
    // Можно добавить специфичные стили для элемента
    if (element.tagName === 'IMG') {
      element.style.filter = 'invert(1) hue-rotate(180deg) brightness(0.8)';
    }
  }

  // Подсветить элементы
  private async highlightElements(selector: string = '*'): Promise<{ highlighted: number }> {
    if (!this.state.isActive) return { highlighted: 0 };

    try {
      const elements = document.querySelectorAll(selector);
      let count = 0;

      elements.forEach(element => {
        if (element instanceof HTMLElement) {
          element.classList.add('extension-highlight');
          count++;
        }
      });

      console.log(`🔦 Подсвечено ${count} элементов`);
      
      // Автоматически убираем подсветку через 5 секунд
      setTimeout(() => {
        this.removeHighlight();
      }, 5000);

      return { highlighted: count };
    } catch (error) {
      console.error('Ошибка при подсветке элементов:', error);
      return { highlighted: 0 };
    }
  }

  // Убрать подсветку
  private removeHighlight(): void {
    document.querySelectorAll('.extension-highlight').forEach(element => {
      element.classList.remove('extension-highlight');
    });
  }

  // Анализ страницы
  private async analyzePage(): Promise<PageAnalysis> {
    console.log('🔍 Начинаем анализ страницы...');

    const analysis: PageAnalysis = {
      url: this.state.pageUrl,
      title: document.title,
      timestamp: Date.now(),
      stats: {
        totalElements: document.querySelectorAll('*').length,
        images: document.querySelectorAll('img').length,
        links: document.querySelectorAll('a').length,
        scripts: document.querySelectorAll('script').length,
        stylesheets: document.querySelectorAll('link[rel="stylesheet"]').length
      },
      meta: this.extractMetaInfo(),
      performance: this.getPerformanceMetrics(),
      structure: this.analyzePageStructure()
    };

    console.log('📊 Анализ страницы завершен:', analysis);
    return analysis;
  }

  // Извлечение мета-информации
  private extractMetaInfo(): Record<string, string> {
    const metaInfo: Record<string, string> = {};
    const metaTags = document.querySelectorAll('meta');

    metaTags.forEach(tag => {
      const name = tag.getAttribute('name') || tag.getAttribute('property');
      const content = tag.getAttribute('content');
      
      if (name && content) {
        metaInfo[name] = content;
      }
    });

    return metaInfo;
  }

  // Получение метрик производительности
  private getPerformanceMetrics(): PerformanceMetrics {
    const perf = performance;
    
    return {
      loadTime: perf.timing.loadEventEnd - perf.timing.navigationStart,
      domReadyTime: perf.timing.domContentLoadedEventEnd - perf.timing.navigationStart,
      firstPaint: (perf as any).firstPaint || 0,
      firstContentfulPaint: (perf as any).firstContentfulPaint || 0,
      memory: (perf as any).memory || null
    };
  }

  // Анализ структуры страницы
  private analyzePageStructure(): PageStructure {
    return {
      hasHeader: document.querySelector('header, [role="banner"]') !== null,
      hasFooter: document.querySelector('footer, [role="contentinfo"]') !== null,
      hasNavigation: document.querySelector('nav, [role="navigation"]') !== null,
      hasMain: document.querySelector('main, [role="main"]') !== null,
      hasArticle: document.querySelector('article') !== null,
      hasAside: document.querySelector('aside') !== null,
      headingLevels: this.countHeadingLevels()
    };
  }

  // Подсчет заголовков по уровням
  private countHeadingLevels(): Record<string, number> {
    const levels: Record<string, number> = {};
    
    for (let i = 1; i <= 6; i++) {
      levels[`h${i}`] = document.querySelectorAll(`h${i}`).length;
    }
    
    return levels;
  }

  // Получить информацию о странице
  private async getPageInfo(): Promise<PageInfo> {
    return {
      url: this.state.pageUrl,
      title: document.title,
      hostname: window.location.hostname,
      protocol: window.location.protocol,
      pathname: window.location.pathname,
      search: window.location.search,
      hash: window.location.hash,
      language: document.documentElement.lang || navigator.language,
      charset: document.characterSet,
      viewport: this.getViewportInfo(),
      cookies: document.cookie.length > 0,
      localStorage: localStorage.length > 0,
      sessionStorage: sessionStorage.length > 0
    };
  }

  // Получить информацию о viewport
  private getViewportInfo(): ViewportInfo {
    const viewport = document.querySelector('meta[name="viewport"]');
    
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      metaContent: viewport?.getAttribute('content') || null
    };
  }

  // Отслеживание кликов
  private trackClick(element: HTMLElement): void {
    // Можно отправлять статистику кликов на сервер или в фоновый скрипт
    const clickData = {
      tagName: element.tagName,
      className: element.className,
      id: element.id,
      href: element.getAttribute('href'),
      timestamp: Date.now(),
      x: 0,
      y: 0
    };

    // Отправляем данные в фоновый скрипт для статистики
    this.sendMessageToBackground({
      type: 'LOG',
      data: {
        level: 'info',
        message: 'Элемент кликнут',
        data: clickData
      }
    });
  }

  // Обработчик позиции прокрутки
  private handleScrollPosition(): void {
    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    
    // Можно добавить логику, реагирующую на прокрутку
    if (scrollPercent > 80) {
      // Пользователь почти доскроллил страницу
      this.sendMessageToBackground({
        type: 'LOG',
        data: {
          level: 'info',
          message: 'Пользователь почти доскроллил страницу',
          data: { scrollPercent }
        }
      });
    }
  }

  // Отрегулировать layout режима чтения
  private adjustReaderModeLayout(): void {
    // Адаптация layout под размер окна
    const readerElements = document.querySelectorAll('.extension-reader-mode');
    
    readerElements.forEach(element => {
      if (element instanceof HTMLElement) {
        if (window.innerWidth < 768) {
          element.style.padding = '10px';
          element.style.fontSize = '16px';
        } else {
          element.style.padding = '20px';
          element.style.fontSize = '18px';
        }
      }
    });
  }

  // Вставить стили
  private injectStyles(): void {
    if (document.getElementById('extension-styles')) return;

    const style = document.createElement('style');
    style.id = 'extension-styles';
    style.textContent = this.styles;
    document.head.appendChild(style);
  }

  // Применить базовые стили
  private applyBaseStyles(): void {
    // Можно добавить базовые стили для всей страницы
    document.body.style.position = 'relative';
  }

  // Отправить статистику загрузки страницы
  private sendPageLoadedStats(): void {
    this.sendMessageToBackground({
      type: 'LOG',
      data: {
        level: 'info',
        message: 'Страница загружена',
        data: {
          url: this.state.pageUrl,
          loadTime: performance.timing.loadEventEnd - performance.timing.navigationStart
        }
      }
    });
  }

  // Отправить статистику выгрузки страницы
  private sendPageUnloadStats(): void {
    const timeOnPage = Date.now() - performance.timing.navigationStart;
    
    this.sendMessageToBackground({
      type: 'LOG',
      data: {
        level: 'info',
        message: 'Страница выгружается',
        data: {
          url: this.state.pageUrl,
          timeOnPage
        }
      }
    });
  }

  // Обработчик переключения расширения
  private handleExtensionToggled(enabled: boolean | undefined): void {
    this.state.isActive = enabled ?? !this.state.isActive;
    
    if (this.state.isActive) {
      this.startDOMObservation();
      this.applyActiveFeatures();
    } else {
      this.stopDOMObservation();
      this.removeAllFeatures();
    }
    
    console.log(`Расширение ${this.state.isActive ? 'включено' : 'выключено'} на этой вкладке`);
  }

  // Обработчик обновления фичи
  private async handleFeatureUpdated(featureId: string | undefined, enabled: boolean | undefined): Promise<void> {
    if (!featureId) return;

    if (enabled) {
      // Найти фичу и применить
      const response = await this.sendMessageToBackground({
        type: 'GET_STATE'
      });

      if (response.success && response.data.features) {
        const feature = response.data.features.find((f: Feature) => f.id === featureId);
        if (feature) {
          await this.applyFeature(feature);
        }
      }
    } else {
      await this.removeFeature(featureId);
    }
  }

  // Переключить на вкладке
  private toggleOnTab(enabled: boolean | undefined): void {
    this.state.isActive = enabled ?? !this.state.isActive;
    
    if (this.state.isActive) {
      this.applyActiveFeatures();
    } else {
      this.removeAllFeatures();
    }
  }

  // Удалить все фичи
  private removeAllFeatures(): void {
    this.state.injectedFeatures.forEach(featureId => {
      this.removeFeature(featureId);
    });
    
    this.state.injectedFeatures.clear();
  }

  // Отправить сообщение в фоновый скрипт
  private sendMessageToBackground(message: Message): Promise<any> {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      });
    });
  }
}

// Интерфейсы для анализа страницы
interface PageAnalysis {
  url: string;
  title: string;
  timestamp: number;
  stats: PageStats;
  meta: Record<string, string>;
  performance: PerformanceMetrics;
  structure: PageStructure;
}

interface PageStats {
  totalElements: number;
  images: number;
  links: number;
  scripts: number;
  stylesheets: number;
}

interface PerformanceMetrics {
  loadTime: number;
  domReadyTime: number;
  firstPaint: number;
  firstContentfulPaint: number;
  memory: any;
}

interface PageStructure {
  hasHeader: boolean;
  hasFooter: boolean;
  hasNavigation: boolean;
  hasMain: boolean;
  hasArticle: boolean;
  hasAside: boolean;
  headingLevels: Record<string, number>;
}

interface PageInfo {
  url: string;
  title: string;
  hostname: string;
  protocol: string;
  pathname: string;
  search: string;
  hash: string;
  language: string;
  charset: string;
  viewport: ViewportInfo;
  cookies: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
}

interface ViewportInfo {
  width: number;
  height: number;
  devicePixelRatio: number;
  metaContent: string | null;
}

// Создаем экземпляр контент-скрипта
const contentScript = new ContentScript();

// Экспортируем для тестов (если нужно)
export { contentScript };

// Глобальные обработчики ошибок для контент-скрипта
window.addEventListener('error', (event) => {
  console.error('Ошибка в контент-скрипте:', event.error);
  
  // Отправляем ошибку в фоновый скрипт для логирования
  chrome.runtime.sendMessage({
    type: 'LOG',
    data: {
      level: 'error',
      message: 'Ошибка в контент-скрипте',
      data: {
        error: event.error?.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      }
    }
  });
});