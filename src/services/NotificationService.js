/**
 * Notification Service for displaying user notifications
 */
export class NotificationService {
  constructor() {
    this.notifications = [];
    this.defaultDuration = 3000;
    this.maxNotifications = 5;
  }

  /**
   * Show success notification
   * @param {string} message - Notification message
   * @param {number} duration - Duration in milliseconds
   */
  showSuccess(message, duration = this.defaultDuration) {
    this.showNotification(message, 'success', duration);
  }

  /**
   * Show error notification
   * @param {string} message - Notification message
   * @param {number} duration - Duration in milliseconds
   */
  showError(message, duration = this.defaultDuration) {
    this.showNotification(message, 'error', duration);
  }

  /**
   * Show warning notification
   * @param {string} message - Notification message
   * @param {number} duration - Duration in milliseconds
   */
  showWarning(message, duration = this.defaultDuration) {
    this.showNotification(message, 'warning', duration);
  }

  /**
   * Show info notification
   * @param {string} message - Notification message
   * @param {number} duration - Duration in milliseconds
   */
  showInfo(message, duration = this.defaultDuration) {
    this.showNotification(message, 'info', duration);
  }

  /**
   * Show notification
   * @param {string} message - Notification message
   * @param {string} type - Notification type (success, error, warning, info)
   * @param {number} duration - Duration in milliseconds
   */
  showNotification(message, type = 'info', duration = this.defaultDuration) {
    const notification = this.createNotificationElement(message, type);
    this.addNotificationToDOM(notification);
    
    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        this.removeNotification(notification);
      }, duration);
    }

    return notification;
  }

  /**
   * Create notification element
   * @param {string} message - Notification message
   * @param {string} type - Notification type
   * @returns {HTMLElement} - Notification element
   */
  createNotificationElement(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icon = this.getIconForType(type);
    
    notification.innerHTML = `
      <div class="notification-content">
        <i class="${icon}"></i>
        <span class="notification-message">${this.sanitizeMessage(message)}</span>
        <button class="notification-close" data-action="close-notification">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;

    // Add event listener for close button
    const closeBtn = notification.querySelector('[data-action="close-notification"]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.removeNotification(notification);
      });
    }

    return notification;
  }

  /**
   * Get icon for notification type
   * @param {string} type - Notification type
   * @returns {string} - Icon class
   */
  getIconForType(type) {
    const icons = {
      success: 'fas fa-check-circle',
      error: 'fas fa-exclamation-circle',
      warning: 'fas fa-exclamation-triangle',
      info: 'fas fa-info-circle',
    };
    
    return icons[type] || icons.info;
  }

  /**
   * Add notification to DOM
   * @param {HTMLElement} notification - Notification element
   */
  addNotificationToDOM(notification) {
    let container = document.getElementById('notification-container');
    
    // Create container if it doesn't exist
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.className = 'notification-container';
      document.body.appendChild(container);
    }

    // Add notification to container
    container.appendChild(notification);
    
    // Add to notifications array
    this.notifications.push(notification);
    
    // Limit number of notifications
    if (this.notifications.length > this.maxNotifications) {
      const oldestNotification = this.notifications.shift();
      this.removeNotification(oldestNotification);
    }

    // Add show class for animation
    setTimeout(() => {
      notification.classList.add('show');
    }, 10);
  }

  /**
   * Remove notification
   * @param {HTMLElement} notification - Notification element
   */
  removeNotification(notification) {
    if (!notification || !notification.parentNode) return;

    // Add hide class for animation
    notification.classList.add('hide');
    
    // Remove after animation
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
      
      // Remove from notifications array
      const index = this.notifications.indexOf(notification);
      if (index > -1) {
        this.notifications.splice(index, 1);
      }
    }, 300);
  }

  /**
   * Clear all notifications
   */
  clearAll() {
    this.notifications.forEach(notification => {
      this.removeNotification(notification);
    });
  }

  /**
   * Sanitize message to prevent XSS
   * @param {string} message - Message to sanitize
   * @returns {string} - Sanitized message
   */
  sanitizeMessage(message) {
    const temp = document.createElement('div');
    temp.textContent = message;
    return temp.innerHTML;
  }

  /**
   * Show alert (legacy support)
   * @param {string} message - Alert message
   */
  showAlert(message) {
    alert(message);
  }

  /**
   * Show confirm dialog
   * @param {string} message - Confirm message
   * @returns {boolean} - User choice
   */
  showConfirm(message) {
    return confirm(message);
  }

  /**
   * Show prompt dialog
   * @param {string} message - Prompt message
   * @param {string} defaultValue - Default value
   * @returns {string|null} - User input or null
   */
  showPrompt(message, defaultValue = '') {
    return prompt(message, defaultValue);
  }
} 