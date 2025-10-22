import { StorageService } from '../services/StorageService';
import { EventEmitter } from '../utils/EventEmitter';

export class Favorites extends EventEmitter {
  constructor() {
    super();
    this.storageService = new StorageService();
    this.items = [];
    this.isOpen = false;
    
    this.init();
  }

  init() {
    this.loadFromStorage();
    this.setupEventListeners();
  }

  loadFromStorage() {
    try {
      const data = this.storageService.get('favorites');
      this.items = data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading favorites from storage:', error);
      this.items = [];
    }
  }

  saveToStorage() {
    try {
      this.storageService.set('favorites', JSON.stringify(this.items));
      this.emit('favorites:updated', this.items);
    } catch (error) {
      console.error('Error saving favorites to storage:', error);
    }
  }

  addItem(product) {
    if (this.hasItem(product.id)) {
      this.showNotification('المنتج موجود بالفعل في المفضلة!');
      return;
    }

    this.items.push({
      ...product,
      addedAt: new Date().toISOString(),
    });
    
    this.saveToStorage();
    this.updateUI();
    this.showNotification('تم إضافة المنتج إلى المفضلة!');
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveToStorage();
    this.updateUI();
    this.showNotification('تم حذف المنتج من المفضلة!');
  }

  hasItem(productId) {
    return this.items.some(item => item.id === productId);
  }

  clear() {
    this.items = [];
    this.saveToStorage();
    this.updateUI();
  }

  getItems() {
    return [...this.items];
  }

  getCount() {
    return this.items.length;
  }

  addAllToCart(cart) {
    if (this.isEmpty()) {
      this.showNotification('قائمة المفضلة فارغة!');
      return;
    }

    this.items.forEach(item => {
      cart.addItem(item);
    });

    this.showNotification(`تم إضافة ${this.items.length} منتجات إلى السلة!`);
  }

  isEmpty() {
    return this.items.length === 0;
  }

  setupEventListeners() {
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-action="open-favorites"]')) {
        this.open();
      }
      
      if (e.target.matches('[data-action="close-favorites"]')) {
        this.close();
      }
      
      if (e.target.matches('[data-action="add-to-favorites"]')) {
        const productId = e.target.dataset.productId;
        this.handleAddToFavorites(productId);
      }
      
      if (e.target.matches('[data-action="remove-from-favorites"]')) {
        const productId = e.target.dataset.productId;
        this.removeItem(productId);
      }
    });
  }

  open() {
    this.isOpen = true;
    this.render();
    document.body.classList.add('favorites-open');
  }

  close() {
    this.isOpen = false;
    document.body.classList.remove('favorites-open');
  }

  render() {
    const favoritesElement = document.getElementById('favorites-sidebar');
    if (!favoritesElement) return;

    favoritesElement.innerHTML = this.getFavoritesHTML();
    this.attachEventListeners();
  }

  getFavoritesHTML() {
    if (this.isEmpty()) {
      return `
        <div class="favorites-empty">
          <i class="fas fa-heart"></i>
          <p>لا توجد منتجات في المفضلة</p>
          <button class="btn btn-primary" data-action="close-favorites">
            متابعة التسوق
          </button>
        </div>
      `;
    }

    return `
      <div class="favorites-header">
        <h3>المفضلة</h3>
        <button class="close-btn" data-action="close-favorites">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="favorites-items">
        ${this.items.map(item => this.getFavoriteItemHTML(item)).join('')}
      </div>
      
      <div class="favorites-actions">
        <button class="btn btn-primary btn-block" data-action="add-all-to-cart">
          إضافة الكل إلى السلة
        </button>
      </div>
    `;
  }

  getFavoriteItemHTML(item) {
    return `
      <div class="favorite-item" data-product-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" class="favorite-item-image">
        <div class="favorite-item-details">
          <h4>${item.name}</h4>
          <p class="price">${item.price.toFixed(2)} ر.س</p>
        </div>
        <div class="favorite-item-actions">
          <button class="btn-add-to-cart" data-action="add-to-cart" data-product-id="${item.id}">
            <i class="fas fa-cart-plus"></i>
          </button>
          <button class="btn-remove" data-action="remove-from-favorites" data-product-id="${item.id}">
            <i class="fas fa-heart-broken"></i>
          </button>
        </div>
      </div>
    `;
  }

  updateUI() {
    this.updateFavoritesCount();
    if (this.isOpen) {
      this.render();
    }
  }

  updateFavoritesCount() {
    const countElements = document.querySelectorAll('[data-favorites-count]');
    countElements.forEach(element => {
      element.textContent = this.getCount();
    });
  }

  showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  attachEventListeners() {
    document.querySelectorAll('[data-action="add-all-to-cart"]').forEach(button => {
      button.addEventListener('click', () => {
        this.emit('favorites:add-all-to-cart');
      });
    });
  }

  refresh() {
    this.loadFromStorage();
    this.updateUI();
  }
}
