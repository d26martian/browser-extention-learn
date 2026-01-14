// Утилиты для инъекции кода и стилей на страницу

class PageInjector {
  // Вставить CSS стили
  static injectCSS(css: string, id?: string): void {
    const styleId = id || 'injected-css-' + Date.now();
    
    // Удаляем старый стиль если есть
    const existingStyle = document.getElementById(styleId);
    if (existingStyle) {
      existingStyle.remove();
    }
    
    // Создаем новый элемент стиля
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = css;
    
    // Вставляем в head
    document.head.appendChild(style);
    
    console.log(`✅ CSS инъектирован: ${styleId}`);
  }

  // Вставить JavaScript код
  static injectJS(code: string, id?: string): void {
    const scriptId = id || 'injected-js-' + Date.now();
    
    // Удаляем старый скрипт если есть
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }
    
    // Создаем новый элемент скрипта
    const script = document.createElement('script');
    script.id = scriptId;
    script.textContent = code;
    
    // Вставляем в body
    document.body.appendChild(script);
    
    console.log(`✅ JavaScript инъектирован: ${scriptId}`);
  }

  // Вставить элемент в DOM
  static injectElement(tagName: string, attributes: Record<string, string> = {}, content?: string): HTMLElement {
    const element = document.createElement(tagName);
    
    // Устанавливаем атрибуты
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    
    // Устанавливаем содержимое
    if (content) {
      element.textContent = content;
    }
    
    // Вставляем в body
    document.body.appendChild(element);
    
    console.log(`✅ Элемент ${tagName} инъектирован`);
    return element;
  }

  // Вставить iframe
  static injectIframe(src: string, attributes: Record<string, string> = {}): HTMLIFrameElement {
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.style.border = 'none';
    
    // Устанавливаем дополнительные атрибуты
    Object.entries(attributes).forEach(([key, value]) => {
      iframe.setAttribute(key, value);
    });
    
    document.body.appendChild(iframe);
    return iframe;
  }

  // Вставить уведомление
  static injectNotification(message: string, type: 'info' | 'warning' | 'error' | 'success' = 'info', duration: number = 5000): void {
    const notification = document.createElement('div');
    notification.className = `extension-notification extension-notification-${type}`;
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-message">${message}</span>
        <button class="notification-close">×</button>
      </div>
    `;
    
    // Стили для уведомления
    const styles = `
      .extension-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        padding: 16px;
        min-width: 300px;
        max-width: 400px;
        z-index: 999999;
        animation: slideIn 0.3s ease;
      }
      
      .extension-notification-info {
        border-left: 4px solid #1890ff;
      }
      
      .extension-notification-success {
        border-left: 4px solid #52c41a;
      }
      
      .extension-notification-warning {
        border-left: 4px solid #faad14;
      }
      
      .extension-notification-error {
        border-left: 4px solid #ff4d4f;
      }
      
      .notification-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .notification-message {
        flex: 1;
        margin-right: 12px;
        font-size: 14px;
        line-height: 1.4;
      }
      
      .notification-close {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        color: #999;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .notification-close:hover {
        color: #333;
      }
      
      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;
    
    // Инжектируем стили
    this.injectCSS(styles, 'notification-styles');
    
    // Обработчик закрытия
    const closeBtn = notification.querySelector('.notification-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        notification.remove();
      });
    }
    
    // Автоматическое закрытие
    if (duration > 0) {
      setTimeout(() => {
        notification.remove();
      }, duration);
    }
    
    document.body.appendChild(notification);
  }

  // Вставить тултип
  static injectTooltip(text: string, x: number, y: number): void {
    const tooltip = document.createElement('div');
    tooltip.className = 'extension-tooltip';
    tooltip.textContent = text;
    tooltip.style.position = 'fixed';
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
    tooltip.style.background = 'rgba(0,0,0,0.8)';
    tooltip.style.color = 'white';
    tooltip.style.padding = '8px 12px';
    tooltip.style.borderRadius = '4px';
    tooltip.style.fontSize = '12px';
    tooltip.style.zIndex = '999999';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.maxWidth = '200px';
    
    document.body.appendChild(tooltip);
    
    // Удаляем тултип через 3 секунды
    setTimeout(() => {
      tooltip.remove();
    }, 3000);
  }

  // Вставить модальное окно
  static injectModal(title: string, content: string, options: {
    width?: string;
    height?: string;
    showClose?: boolean;
    overlayClose?: boolean;
  } = {}): HTMLDivElement {
    const modalId = 'extension-modal-' + Date.now();
    
    const modalHTML = `
      <div class="extension-modal-overlay" id="${modalId}-overlay">
        <div class="extension-modal" style="width: ${options.width || '500px'}; height: ${options.height || 'auto'}">
          <div class="modal-header">
            <h3 class="modal-title">${title}</h3>
            ${options.showClose !== false ? '<button class="modal-close">×</button>' : ''}
          </div>
          <div class="modal-content">
            ${content}
          </div>
        </div>
      </div>
    `;
    
    // Создаем контейнер для модального окна
    const container = document.createElement('div');
    container.innerHTML = modalHTML;
    const modal = container.firstElementChild as HTMLDivElement;
    
    // Стили для модального окна
    const styles = `
      .extension-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999999;
        animation: fadeIn 0.3s ease;
      }
      
      .extension-modal {
        background: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        overflow: hidden;
        animation: slideUp 0.3s ease;
      }
      
      .modal-header {
        padding: 20px 24px;
        border-bottom: 1px solid #eee;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .modal-title {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: #333;
      }
      
      .modal-close {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #999;
        padding: 0;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
      }
      
      .modal-close:hover {
        background: #f5f5f5;
        color: #333;
      }
      
      .modal-content {
        padding: 24px;
        max-height: 70vh;
        overflow-y: auto;
      }
      
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes slideUp {
        from {
          transform: translateY(20px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
    `;
    
    // Инжектируем стили
    this.injectCSS(styles, 'modal-styles');
    
    // Обработчики событий
    const overlay = modal.querySelector('.extension-modal-overlay');
    const closeBtn = modal.querySelector('.modal-close');
    
    if (options.overlayClose !== false && overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          modal.remove();
        }
      });
    }
    
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.remove();
      });
    }
    
    // Добавляем модальное окно на страницу
    document.body.appendChild(modal);
    
    // Добавляем обработчик ESC
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        modal.remove();
        document.removeEventListener('keydown', handleEsc);
      }
    };
    
    document.addEventListener('keydown', handleEsc);
    
    // Удаляем обработчик при закрытии
    modal.addEventListener('DOMNodeRemoved', () => {
      document.removeEventListener('keydown', handleEsc);
    });
    
    return modal;
  }

  // Вставить панель расширения
  static injectSidePanel(content: string, position: 'left' | 'right' = 'right'): HTMLDivElement {
    const panelId = 'extension-panel-' + Date.now();
    
    const panelHTML = `
      <div class="extension-side-panel" id="${panelId}" style="${position}: 0">
        <div class="panel-header">
          <span class="panel-title">Расширение</span>
          <button class="panel-toggle">◀</button>
        </div>
        <div class="panel-content">
          ${content}
        </div>
      </div>
    `;
    
    // Создаем панель
    const container = document.createElement('div');
    container.innerHTML = panelHTML;
    const panel = container.firstElementChild as HTMLDivElement;
    
    // Стили для панели
    const styles = `
      .extension-side-panel {
        position: fixed;
        top: 0;
        bottom: 0;
        width: 300px;
        background: white;
        box-shadow: 0 0 20px rgba(0,0,0,0.1);
        z-index: 999998;
        transition: transform 0.3s ease;
        display: flex;
        flex-direction: column;
      }
      
      .panel-header {
        padding: 16px;
        background: #1890ff;
        color: white;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .panel-title {
        font-weight: 600;
        font-size: 16px;
      }
      
      .panel-toggle {
        background: rgba(255,255,255,0.2);
        border: none;
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 4px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
      }
      
      .panel-toggle:hover {
        background: rgba(255,255,255,0.3);
      }
      
      .panel-content {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
      }
      
      .extension-side-panel.collapsed {
        transform: translateX(100%);
      }
      
      .extension-side-panel[style*="left"] {
        left: 0;
        transform: translateX(-100%);
      }
      
      .extension-side-panel[style*="left"].collapsed {
        transform: translateX(-100%);
      }
      
      .extension-side-panel[style*="right"].collapsed {
        transform: translateX(100%);
      }
    `;
    
    // Инжектируем стили
    this.injectCSS(styles, 'panel-styles');
    
    // Обработчик кнопки свернуть/развернуть
    const toggleBtn = panel.querySelector('.panel-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        panel.classList.toggle('collapsed');
        toggleBtn.textContent = panel.classList.contains('collapsed') ? '▶' : '◀';
      });
    }
    
    // Добавляем панель на страницу
    document.body.appendChild(panel);
    
    return panel;
  }

  // Вставить кнопку расширения
  static injectButton(text: string, onClick: () => void, options: {
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    icon?: string;
    className?: string;
  } = {}): HTMLButtonElement {
    const position = options.position || 'bottom-right';
    
    const button = document.createElement('button');
    button.className = `extension-button ${options.className || ''}`;
    button.textContent = text;
    
    if (options.icon) {
      button.innerHTML = `<span class="button-icon">${options.icon}</span> ${text}`;
    }
    
    // Позиционирование
    const positions = {
      'top-left': { top: '20px', left: '20px' },
      'top-right': { top: '20px', right: '20px' },
      'bottom-left': { bottom: '20px', left: '20px' },
      'bottom-right': { bottom: '20px', right: '20px' }
    };
    
    Object.assign(button.style, {
      position: 'fixed',
      zIndex: '999997',
      background: '#1890ff',
      color: 'white',
      border: 'none',
      borderRadius: '20px',
      padding: '10px 20px',
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s ease',
      ...positions[position]
    });
    
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'translateY(-2px)';
      button.style.boxShadow = '0 6px 16px rgba(0,0,0,0.2)';
    });
    
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'translateY(0)';
      button.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    });
    
    button.addEventListener('click', onClick);
    
    document.body.appendChild(button);
    return button;
  }

  // Удалить все инъекции расширения
  static removeAllInjections(): void {
    // Удаляем все элементы с классами расширения
    const selectors = [
      '.extension-notification',
      '.extension-modal-overlay',
      '.extension-side-panel',
      '.extension-button',
      '.extension-tooltip',
      '[id^="injected-"]',
      '[id^="extension-modal-"]',
      '[id^="extension-panel-"]'
    ];
    
    selectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        element.remove();
      });
    });
    
    console.log('🧹 Все инъекции расширения удалены');
  }

  // Проверить, вставлен ли элемент
  static isInjected(elementId: string): boolean {
    return document.getElementById(elementId) !== null;
  }

  // Получить все инъекции
  static getAllInjections(): HTMLElement[] {
    const injections: HTMLElement[] = [];
    
    // Находим все элементы с префиксом extension-
    document.querySelectorAll('[class*="extension-"]').forEach(element => {
      if (element instanceof HTMLElement) {
        injections.push(element);
      }
    });
    
    // Находим все элементы с id начинающимся с injected-
    document.querySelectorAll('[id^="injected-"]').forEach(element => {
      if (element instanceof HTMLElement) {
        injections.push(element);
      }
    });
    
    return injections;
  }
}

export default PageInjector;