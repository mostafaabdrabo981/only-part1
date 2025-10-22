import { loadProducts, getProduct } from '../services/ProductService';
import { addToCart, getCartItems } from '../services/CartService';
import { addToFavorites, removeFromFavorites, isFavorite } from '../services/FavoritesService';
import { NotificationService } from '../services/NotificationService';

/**
 * Product Grid Component for displaying and managing products
 */
export class ProductGrid {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.notificationService = new NotificationService();
    
    this.products = [];
    // Version to track products changes for memoization
    this.productsVersion = 0;
    this.filters = {
      search: '',
      category: '',
      minPrice: undefined,
      maxPrice: undefined,
    };
    this.sortBy = '';
    // cache keys for memoization
    this._lastFilterKey = null;
    this._lastRenderedIdsKey = null;
    
    this.init();
  }

  /**
   * Initialize the component
   */
  init() {
    this.setupEventListeners();
    this.loadProducts();
  }

  /**
   * Setup event listeners for filters and interactions
   */
  setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', this.debounce(() => {
        this.filters.search = searchInput.value;
        this.filterAndDisplayProducts();
      }, 300));
    }

    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
      categoryFilter.addEventListener('change', () => {
        this.filters.category = categoryFilter.value;
        this.filterAndDisplayProducts();
      });
    }

    // Price filters
    const priceMin = document.getElementById('priceMin');
    if (priceMin) {
      priceMin.addEventListener('input', () => {
        this.filters.minPrice = priceMin.value ? parseFloat(priceMin.value) : undefined;
        this.filterAndDisplayProducts();
      });
    }

    const priceMax = document.getElementById('priceMax');
    if (priceMax) {
      priceMax.addEventListener('input', () => {
        this.filters.maxPrice = priceMax.value ? parseFloat(priceMax.value) : undefined;
        this.filterAndDisplayProducts();
      });
    }

    // Sort filter
    const sortPrice = document.getElementById('sortPrice');
    if (sortPrice) {
      sortPrice.addEventListener('change', () => {
        this.sortBy = sortPrice.value;
        this.filterAndDisplayProducts();
      });
    }

    // Product interaction events
    this.container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;

      const action = target.dataset.action;
      const productId = target.dataset.productId;

      switch (action) {
        case 'add-to-cart':
          this.handleAddToCart(productId);
          break;
        case 'toggle-favorite':
          this.handleToggleFavorite(productId);
          break;
        case 'view-details':
          this.handleViewDetails(productId);
          break;
      }
    });
  }

  /**
   * Load products and display them
   */
  async loadProducts() {
    try {
      this.products = await loadProducts();
      // bump version so cached filtered results are invalidated
      this.productsVersion = (this.productsVersion || 0) + 1;
      this.filterAndDisplayProducts();
    } catch (error) {
      console.error('Error loading products:', error);
      this.showErrorMessage('حدث خطأ في تحميل المنتجات');
    }
  }

  /**
   * Filter and display products based on current filters
   */
  async filterAndDisplayProducts() {
    try {
      // Build a cache key from filters, sort and products version (acts like useMemo)
      const filterKey = JSON.stringify({ filters: this.filters, sortBy: this.sortBy, v: this.productsVersion });
      if (filterKey === this._lastFilterKey) {
        // nothing changed in filters/sort/products; skip expensive operations
        return;
      }

      let filteredProducts = this.filterProducts(this.products);
      filteredProducts = this.sortProducts(filteredProducts, this.sortBy);
      this._lastFilterKey = filterKey;
      this.displayProducts(filteredProducts);
    } catch (error) {
      console.error('Error filtering products:', error);
      this.showErrorMessage('حدث خطأ في فلترة المنتجات');
    }
  }

  /**
   * Filter products based on current filters
   * @param {Array} products - Products to filter
   * @returns {Array} - Filtered products
   */
  filterProducts(products) {
    return products.filter(product => {
      // Search filter
      if (this.filters.search && !product.name.toLowerCase().includes(this.filters.search.toLowerCase())) {
        return false;
      }
      
      // Category filter
      if (this.filters.category && product.category !== this.filters.category) {
        return false;
      }
      
      // Price filters
      if (this.filters.minPrice !== undefined && product.price < this.filters.minPrice) {
        return false;
      }
      
      if (this.filters.maxPrice !== undefined && product.price > this.filters.maxPrice) {
        return false;
      }
      
      return true;
    });
  }

  /**
   * Sort products based on sort criteria
   * @param {Array} products - Products to sort
   * @param {string} sortBy - Sort criteria
   * @returns {Array} - Sorted products
   */
  sortProducts(products, sortBy) {
    const sortedProducts = [...products];
    
    switch (sortBy) {
      case 'price-low':
        sortedProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        sortedProducts.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        // No sorting
        break;
    }
    
    return sortedProducts;
  }

  /**
   * Display products in the grid
   * @param {Array} products - Products to display
   */
  displayProducts(products) {
    if (!this.container) return;

    // if result set didn't change (same ids), avoid re-render to save work
    const idsKey = products.map(p => p.id).join(',');
    if (idsKey === this._lastRenderedIdsKey) {
      // still update favorite buttons in case state changed
      products.forEach(p => {
        const isFav = isFavorite(p.id);
        this.updateFavoriteButton(p.id, isFav);
      });
      return;
    }

    if (products.length === 0) {
      this.container.innerHTML = `
        <div class="no-products">
          <i class="fas fa-search"></i>
          <p>لا توجد منتجات متاحة حالياً</p>
        </div>
      `;
      this._lastRenderedIdsKey = '';
      return;
    }

    const productsHtml = `
      <div class="products-grid">
        ${products.map(product => this.getProductCardHTML(product)).join('')}
      </div>
    `;
    this.container.innerHTML = productsHtml;
    this._lastRenderedIdsKey = idsKey;
  }

  /**
   * Generate HTML for a product card
   * @param {Object} product - Product data
   * @returns {string} - Product card HTML
   */
  getProductCardHTML(product) {
    const isFavoriteProduct = isFavorite(product.id);
    
    return `
      <div class="product-card" data-product-id="${product.id}">
        <div class="product-image">
          <img 
            src="${product.image}" 
            alt="${product.name}" 
            loading="lazy" decoding="async" width="300" height="200"
            data-action="view-details"
            data-product-id="${product.id}"
            style="cursor: pointer;"
          />
          <button 
            class="favorite-btn ${isFavoriteProduct ? 'active' : ''}" 
            data-action="toggle-favorite"
            data-product-id="${product.id}"
            title="${isFavoriteProduct ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}"
          >
            <i class="fa-solid fa-heart"></i>
          </button>
        </div>
        <div class="product-info">
          <h3 
            class="product-title" 
            data-action="view-details"
            data-product-id="${product.id}"
            style="cursor: pointer;"
          >
            ${product.name}
          </h3>
          <p class="product-description">${product.description}</p>
          <div class="product-price">${product.price.toFixed(2)} ر.س</div>
          <div class="product-actions">
            <button 
              class="add-to-cart-btn" 
              data-action="add-to-cart"
              data-product-id="${product.id}"
            >
              <i class="fa-solid fa-cart-plus"></i> إضافة للسلة
            </button>
            <button 
              class="view-details-btn" 
              data-action="view-details"
              data-product-id="${product.id}"
            >
              <i class="fa-solid fa-eye"></i> عرض التفاصيل
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Handle add to cart action
   * @param {string|number} productId - Product ID
   */
  async handleAddToCart(productId) {
    try {
      const success = await addToCart(productId);
      if (success) {
        this.notificationService.showSuccess('تم إضافة المنتج إلى السلة!');
      } else {
        this.notificationService.showError('فشل في إضافة المنتج إلى السلة');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      this.notificationService.showError('حدث خطأ في إضافة المنتج إلى السلة');
    }
  }

  /**
   * Handle toggle favorite action
   * @param {string|number} productId - Product ID
   */
  async handleToggleFavorite(productId) {
    try {
      const isFavoriteProduct = isFavorite(productId);
      
      if (isFavoriteProduct) {
        removeFromFavorites(productId);
        this.notificationService.showSuccess('تم إزالة المنتج من المفضلة');
      } else {
        const success = await addToFavorites(productId);
        if (success) {
        this.notificationService.showSuccess('تم إضافة المنتج إلى المفضلة');
        } else {
          this.notificationService.showError('فشل في إضافة المنتج إلى المفضلة');
        }
      }

      // Update the favorite button state
      this.updateFavoriteButton(productId, !isFavoriteProduct);
    } catch (error) {
      console.error('Error toggling favorite:', error);
      this.notificationService.showError('حدث خطأ في تحديث المفضلة');
    }
  }

  /**
   * Handle view details action
   * @param {string|number} productId - Product ID
   */
  handleViewDetails(productId) {
    window.location.href = `details.html?id=${productId}`;
  }

  /**
   * Update favorite button state
   * @param {string|number} productId - Product ID
   * @param {boolean} isFavorite - Whether product is favorite
   */
  updateFavoriteButton(productId, isFavorite) {
    const button = this.container.querySelector(`[data-product-id="${productId}"][data-action="toggle-favorite"]`);
    if (button) {
      button.classList.toggle('active', isFavorite);
      button.title = isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة';
    }
  }

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showErrorMessage(message) {
    if (this.container) {
      this.container.innerHTML = `
        <div class="error-message">
          <i class="fas fa-exclamation-triangle"></i>
          <p>${message}</p>
        </div>
      `;
    }
  }

  /**
   * Debounce function for performance optimization
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in milliseconds
   * @returns {Function} - Debounced function
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Refresh products data
   */
  async refresh() {
    await this.loadProducts();
  }
} 