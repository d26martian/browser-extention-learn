// Расширенный наблюдатель за изменениями DOM

interface DOMObserverConfig {
  target?: HTMLElement;
  childList?: boolean;
  subtree?: boolean;
  attributes?: boolean;
  attributeFilter?: string[];
  characterData?: boolean;
  characterDataOldValue?: boolean;
  attributeOldValue?: boolean;
  onMutation?: (mutations: MutationRecord[]) => void;
  onElementAdded?: (element: HTMLElement) => void;
  onElementRemoved?: (element: HTMLElement) => void;
  onAttributeChanged?: (element: HTMLElement, attributeName: string, oldValue: string | null, newValue: string | null) => void;
  onTextChanged?: (node: Node, oldText: string, newText: string) => void;
}

// Интерфейс для хранения данных об элементе
interface ElementObserverData {
  mutationCount: number;
  observers: Map<string, ResizeObserver | IntersectionObserver>;
}

class DOMObserver {
  private observer: MutationObserver | null = null;
  private config: DOMObserverConfig;
  
  // Используем Map вместо WeakMap для хранения дополнительных данных
  private observedElements = new Map<HTMLElement, ElementObserverData>();
  private elementCallbacks = new Map<string, (element: HTMLElement) => void>();

  constructor(config: DOMObserverConfig = {}) {
    this.config = {
      target: document.body,
      childList: true,
      subtree: true,
      attributes: true,
      ...config
    };
  }

  // Начать наблюдение
  start(): void {
    if (this.observer) {
      console.warn('Наблюдение уже запущено');
      return;
    }

    this.observer = new MutationObserver((mutations) => {
      this.handleMutations(mutations);
    });

    const observerConfig: MutationObserverInit = {
      childList: this.config.childList || false,
      subtree: this.config.subtree || false,
      attributes: this.config.attributes || false,
      attributeFilter: this.config.attributeFilter,
      characterData: this.config.characterData || false,
      characterDataOldValue: this.config.characterDataOldValue || false,
      attributeOldValue: this.config.attributeOldValue || false
    };

    const target = this.config.target || document.body;
    this.observer.observe(target, observerConfig);

    console.log('👀 Наблюдение за DOM начато');
  }

  // Остановить наблюдение
  stop(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    
    // Отключаем всех дополнительных наблюдателей
    this.observedElements.forEach((data, element) => {
      data.observers.forEach((observer, key) => {
        if (observer.disconnect) {
          observer.disconnect();
        }
        if (observer.unobserve) {
          observer.unobserve(element);
        }
      });
    });
    
    this.observedElements.clear();
    this.elementCallbacks.clear();
    
    console.log('👀 Наблюдение за DOM остановлено');
  }

  // Обработка мутаций
  private handleMutations(mutations: MutationRecord[]): void {
    // Вызываем общий обработчик если он есть
    if (this.config.onMutation) {
      this.config.onMutation(mutations);
    }

    mutations.forEach(mutation => {
      switch (mutation.type) {
        case 'childList':
          this.handleChildListMutation(mutation);
          break;
        case 'attributes':
          this.handleAttributeMutation(mutation);
          break;
        case 'characterData':
          this.handleCharacterDataMutation(mutation);
          break;
      }
    });
  }

  // Обработка изменений в дочерних элементах
  private handleChildListMutation(mutation: MutationRecord): void {
    // Обработка добавленных узлов
    mutation.addedNodes.forEach(node => {
      if (node instanceof HTMLElement) {
        this.handleElementAdded(node);
      }
    });

    // Обработка удаленных узлов
    mutation.removedNodes.forEach(node => {
      if (node instanceof HTMLElement) {
        this.handleElementRemoved(node);
      }
    });
  }

  // Обработка добавленного элемента
  private handleElementAdded(element: HTMLElement): void {
    // Получаем или создаем данные об элементе
    const elementData = this.observedElements.get(element);
    
    if (elementData) {
      // Увеличиваем счетчик наблюдения
      elementData.mutationCount++;
    } else {
      // Создаем новые данные
      this.observedElements.set(element, {
        mutationCount: 1,
        observers: new Map()
      });
    }

    // Вызываем обработчик если он есть
    if (this.config.onElementAdded) {
      this.config.onElementAdded(element);
    }

    // Проверяем селекторы
    this.checkSelectors(element);

    // Рекурсивно обрабатываем дочерние элементы
    if (this.config.childList && this.config.subtree) {
      element.querySelectorAll('*').forEach(child => {
        if (child instanceof HTMLElement) {
          this.handleElementAdded(child);
        }
      });
    }
  }

  // Обработка удаленного элемента
  private handleElementRemoved(element: HTMLElement): void {
    const elementData = this.observedElements.get(element);
    
    if (elementData) {
      // Уменьшаем счетчик наблюдения
      elementData.mutationCount--;
      
      if (elementData.mutationCount <= 0) {
        // Отключаем всех дополнительных наблюдателей
        elementData.observers.forEach((observer, key) => {
          if (observer.disconnect) {
            observer.disconnect();
          }
          if (observer.unobserve) {
            observer.unobserve(element);
          }
        });
        
        // Удаляем элемент из наблюдения
        this.observedElements.delete(element);
      }
    }

    // Вызываем обработчик если он есть
    if (this.config.onElementRemoved) {
      this.config.onElementRemoved(element);
    }
  }

  // Обработка изменения атрибутов
  private handleAttributeMutation(mutation: MutationRecord): void {
    if (mutation.target instanceof HTMLElement && mutation.attributeName) {
      const oldValue = mutation.oldValue;
      const newValue = mutation.target.getAttribute(mutation.attributeName);

      // Вызываем обработчик если он есть
      if (this.config.onAttributeChanged) {
        this.config.onAttributeChanged(
          mutation.target,
          mutation.attributeName,
          oldValue,
          newValue
        );
      }
    }
  }

  // Обработка изменения текста
  private handleCharacterDataMutation(mutation: MutationRecord): void {
    if (mutation.target instanceof Text && mutation.oldValue !== null) {
      const oldText = mutation.oldValue;
      const newText = mutation.target.textContent || '';

      // Вызываем обработчик если он есть
      if (this.config.onTextChanged) {
        this.config.onTextChanged(mutation.target, oldText, newText);
      }
    }
  }

  // Проверка селекторов
  private checkSelectors(element: HTMLElement): void {
    this.elementCallbacks.forEach((callback, selector) => {
      if (element.matches(selector)) {
        callback(element);
      }

      // Проверяем дочерние элементы
      element.querySelectorAll(selector).forEach(child => {
        if (child instanceof HTMLElement) {
          callback(child);
        }
      });
    });
  }

  // Наблюдать за появлением элемента по селектору
  watchForSelector(selector: string, callback: (element: HTMLElement) => void): void {
    this.elementCallbacks.set(selector, callback);

    // Проверяем существующие элементы
    document.querySelectorAll(selector).forEach(element => {
      if (element instanceof HTMLElement) {
        callback(element);
      }
    });

    console.log(`👀 Наблюдение за селектором: ${selector}`);
  }

  // Прекратить наблюдение за селектором
  unwatchSelector(selector: string): void {
    this.elementCallbacks.delete(selector);
    console.log(`👀 Прекращено наблюдение за селектором: ${selector}`);
  }

  // Найти и наблюдать за динамически добавляемыми элементами
  watchDynamicElements(config: {
    selector: string;
    onAppear: (element: HTMLElement) => void;
    onDisappear?: (element: HTMLElement) => void;
    once?: boolean;
  }): void {
    const { selector, onAppear, onDisappear, once = false } = config;
    const appearedElements = new Set<HTMLElement>();

    this.watchForSelector(selector, (element) => {
      if (!appearedElements.has(element)) {
        appearedElements.add(element);
        onAppear(element);

        if (once) {
          // Прекращаем наблюдение после первого появления
          this.unwatchSelector(selector);
        }
      }
    });

    // Наблюдение за удалением элементов (если нужно)
    if (onDisappear) {
      const originalOnElementRemoved = this.config.onElementRemoved;
      
      this.config.onElementRemoved = (removedElement) => {
        // Вызываем оригинальный обработчик если он был
        if (originalOnElementRemoved) {
          originalOnElementRemoved(removedElement);
        }
        
        if (removedElement.matches(selector) && appearedElements.has(removedElement)) {
          appearedElements.delete(removedElement);
          onDisappear(removedElement);
        }

        // Проверяем удаленные дочерние элементы
        removedElement.querySelectorAll(selector).forEach(child => {
          if (child instanceof HTMLElement && appearedElements.has(child)) {
            appearedElements.delete(child);
            onDisappear(child);
          }
        });
      };
    }
  }

  // Наблюдать за изменениями размера элемента
  watchElementSize(element: HTMLElement, callback: (size: { width: number; height: number }) => void): void {
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        callback({ width, height });
      }
    });

    resizeObserver.observe(element);

    // Сохраняем observer в данные элемента
    const elementData = this.observedElements.get(element);
    
    if (elementData) {
      elementData.observers.set('resize', resizeObserver);
    } else {
      // Создаем новые данные для элемента
      const observers = new Map<string, ResizeObserver | IntersectionObserver>();
      observers.set('resize', resizeObserver);
      
      this.observedElements.set(element, {
        mutationCount: 0, // Элемент может быть уже в DOM, но не отслеживается мутациями
        observers
      });
    }

    // Начальный вызов
    callback({
      width: element.offsetWidth,
      height: element.offsetHeight
    });
  }

  // Наблюдать за видимостью элемента
  watchElementVisibility(element: HTMLElement, callback: (isVisible: boolean) => void): void {
    const intersectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        callback(entry.isIntersecting);
      }
    }, {
      threshold: 0.1
    });

    intersectionObserver.observe(element);

    // Сохраняем observer в данные элемента
    const elementData = this.observedElements.get(element);
    
    if (elementData) {
      elementData.observers.set('intersection', intersectionObserver);
    } else {
      // Создаем новые данные для элемента
      const observers = new Map<string, ResizeObserver | IntersectionObserver>();
      observers.set('intersection', intersectionObserver);
      
      this.observedElements.set(element, {
        mutationCount: 0,
        observers
      });
    }
  }

  // Остановить наблюдение за размером элемента
  unwatchElementSize(element: HTMLElement): void {
    const elementData = this.observedElements.get(element);
    if (elementData) {
      const resizeObserver = elementData.observers.get('resize');
      if (resizeObserver) {
        resizeObserver.unobserve(element);
        elementData.observers.delete('resize');
        
        // Если больше нет наблюдателей и элемент не отслеживается мутациями, удаляем данные
        if (elementData.observers.size === 0 && elementData.mutationCount === 0) {
          this.observedElements.delete(element);
        }
      }
    }
  }

  // Остановить наблюдение за видимостью элемента
  unwatchElementVisibility(element: HTMLElement): void {
    const elementData = this.observedElements.get(element);
    if (elementData) {
      const intersectionObserver = elementData.observers.get('intersection');
      if (intersectionObserver) {
        intersectionObserver.unobserve(element);
        elementData.observers.delete('intersection');
        
        // Если больше нет наблюдателей и элемент не отслеживается мутациями, удаляем данные
        if (elementData.observers.size === 0 && elementData.mutationCount === 0) {
          this.observedElements.delete(element);
        }
      }
    }
  }

  // Получить статистику наблюдения
  getStats(): {
    observedElements: number;
    watchedSelectors: number;
    elementObservers: number;
    isObserving: boolean;
  } {
    let totalObservers = 0;
    
    this.observedElements.forEach(data => {
      totalObservers += data.observers.size;
    });
    
    return {
      observedElements: this.observedElements.size,
      watchedSelectors: this.elementCallbacks.size,
      elementObservers: totalObservers,
      isObserving: this.observer !== null
    };
  }

  // Очистить все наблюдения
  clear(): void {
    this.stop();
    this.observedElements.clear();
    this.elementCallbacks.clear();
    console.log('🧹 Все наблюдения очищены');
  }

  // Получить информацию об отслеживаемом элементе
  getElementData(element: HTMLElement): ElementObserverData | null {
    return this.observedElements.get(element) || null;
  }

  // Проверить, отслеживается ли элемент
  isElementObserved(element: HTMLElement): boolean {
    return this.observedElements.has(element);
  }
}

// Утилиты для работы с DOM
export const DOMUtils = {
  // Ждать появления элемента
  waitForElement(selector: string, timeout: number = 10000): Promise<HTMLElement> {
    return new Promise((resolve, reject) => {
      // Проверяем, существует ли элемент
      const element = document.querySelector(selector);
      if (element instanceof HTMLElement) {
        resolve(element);
        return;
      }

      // Настраиваем наблюдатель
      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (element instanceof HTMLElement) {
          observer.disconnect();
          clearTimeout(timeoutId);
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      // Таймаут
      const timeoutId = setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Элемент ${selector} не найден за ${timeout}ms`));
      }, timeout);
    });
  },

  // Ждать исчезновения элемента
  waitForElementRemoval(selector: string, timeout: number = 10000): Promise<void> {
    return new Promise((resolve, reject) => {
      // Проверяем, существует ли элемент
      if (!document.querySelector(selector)) {
        resolve();
        return;
      }

      // Настраиваем наблюдатель
      const observer = new MutationObserver(() => {
        if (!document.querySelector(selector)) {
          observer.disconnect();
          clearTimeout(timeoutId);
          resolve();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      // Таймаут
      const timeoutId = setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Элемент ${selector} не исчез за ${timeout}ms`));
      }, timeout);
    });
  },

  // Получить все текстовые узлы
  getAllTextNodes(root: Node = document.body): Text[] {
    const textNodes: Text[] = [];
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node;
    while ((node = walker.nextNode())) {
      textNodes.push(node as Text);
    }

    return textNodes;
  },

  // Найти элемент по тексту
  findElementByText(text: string, exact: boolean = false): HTMLElement | null {
    const elements = document.querySelectorAll('*');
    
    for (const element of elements) {
      if (element instanceof HTMLElement) {
        const elementText = element.textContent?.trim() || '';
        
        if (exact) {
          if (elementText === text) {
            return element;
          }
        } else {
          if (elementText.includes(text)) {
            return element;
          }
        }
      }
    }
    
    return null;
  },

  // Получить путь до элемента
  getElementPath(element: HTMLElement): string {
    const path: string[] = [];
    let currentElement: HTMLElement | null = element;
    
    while (currentElement && currentElement !== document.body) {
      let selector = currentElement.tagName.toLowerCase();
      
      if (currentElement.id) {
        selector += `#${currentElement.id}`;
      } else if (currentElement.className && typeof currentElement.className === 'string') {
        const classes = Array.from(currentElement.classList)
          .filter(c => !c.startsWith('extension-'))
          .join('.');
        if (classes) {
          selector += `.${classes}`;
        }
      }
      
      path.unshift(selector);
      currentElement = currentElement.parentElement;
    }
    
    return path.join(' > ');
  },

  // Клонировать элемент без событий
  cloneWithoutEvents(element: HTMLElement): HTMLElement {
    const clone = element.cloneNode(true) as HTMLElement;
    
    // Удаляем все обработчики событий
    const removeEventListeners = (node: Node) => {
      if (node instanceof HTMLElement) {
        // Создаем новый элемент с теми же атрибутами, но без событий
        const newElement = document.createElement(node.tagName);
        
        // Копируем атрибуты
        Array.from(node.attributes).forEach(attr => {
          newElement.setAttribute(attr.name, attr.value);
        });
        
        // Копируем детей
        while (node.firstChild) {
          newElement.appendChild(removeEventListeners(node.firstChild));
        }
        
        // Заменяем оригинальный элемент
        node.parentNode?.replaceChild(newElement, node);
        return newElement;
      }
      return node.cloneNode(true);
    };
    
    return removeEventListeners(clone) as HTMLElement;
  },

  // Получить все элементы по XPath
  getElementsByXPath(xpath: string, context: Node = document): Node[] {
    const nodes: Node[] = [];
    const result = document.evaluate(
      xpath,
      context,
      null,
      XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
      null
    );
    
    for (let i = 0; i < result.snapshotLength; i++) {
      nodes.push(result.snapshotItem(i)!);
    }
    
    return nodes;
  },

  // Проверить, находится ли элемент в viewport
  isInViewport(element: HTMLElement): boolean {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  },

  // Прокрутить к элементу с плавной анимацией
  scrollToElement(element: HTMLElement, options: ScrollIntoViewOptions = {}): void {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'nearest',
      ...options
    });
  },

  // Создать уникальный селектор для элемента
  createUniqueSelector(element: HTMLElement): string {
    const parts: string[] = [];
    let currentElement: HTMLElement | null = element;
    
    while (currentElement && currentElement !== document.body) {
      let selector = currentElement.tagName.toLowerCase();
      
      if (currentElement.id) {
        selector += `#${currentElement.id}`;
        parts.unshift(selector);
        break;
      }
      
      // Добавляем классы если есть
      if (currentElement.className && typeof currentElement.className === 'string') {
        const classes = Array.from(currentElement.classList)
          .filter(c => c && !c.startsWith('extension-'))
          .join('.');
        
        if (classes) {
          selector += `.${classes}`;
        }
      }
      
      // Добавляем nth-child если нужно
      if (currentElement.parentElement) {
        const children = Array.from(currentElement.parentElement.children);
        const index = children.indexOf(currentElement) + 1;
        
        if (children.length > 1) {
          selector += `:nth-child(${index})`;
        }
      }
      
      parts.unshift(selector);
      currentElement = currentElement.parentElement;
    }
    
    return parts.join(' > ');
  }
};

export default DOMObserver;