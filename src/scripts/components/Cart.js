import { StorageService } from '../services/StorageService';
import { EventEmitter } from '../utils/EventEmitter';

export class Cart extends EventEmitter {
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
      const data = this.storageService.get('cart');
      this.items = data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading cart from storage:', error);
      this.items = [];
    }
  }

  saveToStorage() {
    try {
      this.storageService.set('cart', JSON.stringify(this.items));
      this.emit('cart:updated', this.items);
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  }

  addItem(product) {
    const existingItem = this.items.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({
        ...product,
        quantity: 1,
        addedAt: new Date().toISOString(),
      });
    }
    
    this.saveToStorage();
    this.updateUI();
    this.showNotification('تم إضافة المنتج إلى السلة!');
  }

  removeItem(productId) {
    const item = this.items.find(item => item.id === productId);
    if (!item) return;

    this.items = this.items.filter(item => item.id !== productId);
    this.saveToStorage();
    this.updateUI();
    this.showNotification('تم حذف المنتج من السلة!');
  }

  updateQuantity(productId, quantity) {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    const item = this.items.find(item => item.id === productId);
    if (item) {
      item.quantity = quantity;
      this.saveToStorage();
      this.updateUI();
    }
  }

  clear() {
    this.items = [];
    this.saveToStorage();
    this.updateUI();
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getItemCount() {
    return this.items.reduce((count, item) => count + item.quantity, 0);
  }

  isEmpty() {
    return this.items.length === 0;
  }

  setupEventListeners() {
    // Listen for cart button clicks
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-action="open-cart"]')) {
        this.open();
      }
      
      if (e.target.matches('[data-action="close-cart"]')) {
        this.close();
      }
      
      if (e.target.matches('[data-action="add-to-cart"]')) {
        const productId = e.target.dataset.productId;
        this.handleAddToCart(productId);
      }
    });

    // Listen for quantity changes
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-action="decrease-quantity"]')) {
        const productId = e.target.dataset.productId;
        const item = this.items.find(item => item.id === productId);
        if (item) {
          this.updateQuantity(productId, item.quantity - 1);
        }
      }
      
      if (e.target.matches('[data-action="increase-quantity"]')) {
        const productId = e.target.dataset.productId;
        const item = this.items.find(item => item.id === productId);
        if (item) {
          this.updateQuantity(productId, item.quantity + 1);
        }
      }
    });
  }

  open() {
    this.isOpen = true;
    this.render();
    document.body.classList.add('cart-open');
  }

  close() {
    this.isOpen = false;
    document.body.classList.remove('cart-open');
  }

  render() {
    const cartElement = document.getElementById('cart-sidebar');
    if (!cartElement) return;

    cartElement.innerHTML = this.getCartHTML();
    this.attachEventListeners();
  }

  getCartHTML() {
    if (this.isEmpty()) {
      return `
        <div class="cart-empty">
          <i class="fas fa-shopping-cart"></i>
          <p>السلة فارغة</p>
          <button class="btn btn-primary" data-action="close-cart">
            متابعة التسوق
          </button>
        </div>
      `;
    }

    return `
      <div class="cart-header">
        <h3>سلة التسوق</h3>
        <button class="close-btn" data-action="close-cart">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="cart-items">
        ${this.items.map(item => this.getCartItemHTML(item)).join('')}
      </div>
      
      <div class="cart-summary">
        <div class="cart-total">
          <span>الإجمالي:</span>
          <span>${this.getTotal().toFixed(2)} ر.س</span>
        </div>
        <button class="btn btn-primary btn-block" data-action="checkout">
          إتمام الشراء
        </button>
      </div>
    `;
  }

  getCartItemHTML(item) {
    return `
      <div class="cart-item" data-product-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <p class="price">${item.price.toFixed(2)} ر.س</p>
          <div class="quantity-controls">
            <button class="btn-quantity" data-action="decrease-quantity" data-product-id="${item.id}">
              <i class="fas fa-minus"></i>
            </button>
            <span class="quantity">${item.quantity}</span>
            <button class="btn-quantity" data-action="increase-quantity" data-product-id="${item.id}">
              <i class="fas fa-plus"></i>
            </button>
          </div>
        </div>
        <button class="btn-remove" data-action="remove-from-cart" data-product-id="${item.id}">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;
  }

  updateUI() {
    this.updateCartCount();
    if (this.isOpen) {
      this.render();
    }
  }

  updateCartCount() {
    const countElements = document.querySelectorAll('[data-cart-count]');
    countElements.forEach(element => {
      element.textContent = this.getItemCount();
    });
  }

  showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  attachEventListeners() {
    // Attach event listeners to dynamically created elements
    document.querySelectorAll('[data-action="remove-from-cart"]').forEach(button => {
      button.addEventListener('click', (e) => {
        const productId = e.target.closest('[data-product-id]').dataset.productId;
        this.removeItem(productId);
      });
    });

    document.querySelectorAll('[data-action="checkout"]').forEach(button => {
      button.addEventListener('click', () => {
        this.checkout();
      });
    });
  }

  checkout() {
    if (this.isEmpty()) {
      this.showNotification('السلة فارغة!');
      return;
    }

    // TODO: Implement checkout logic
    this.showNotification('تمت متابعة طلبك! هذه وظيفة تجريبية فقط.');
  }

  refresh() {
    this.loadFromStorage();
    this.updateUI();
  }
}
