/**
 * Navigation Service for handling navigation loading and management
 */
export class NavigationService {
  constructor() {
    this.navPlaceholder = document.getElementById('nav-placeholder');
  }

  /**
   * Load navigation component
   */
  async loadNavigation() {
    try {
      const response = await fetch('../../pages/components/nav.html');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const navHtml = await response.text();
      
      if (this.navPlaceholder) {
        this.navPlaceholder.innerHTML = navHtml;
        this.setupNavigationEvents();
      }
    } catch (error) {
      console.error('Error loading navigation:', error);
      this.showNavigationError();
    }
  }

  /**
   * Setup navigation events
   */
  setupNavigationEvents() {
    // Setup cart events
    this.setupCartEvents();
    
    // Setup favorites events
    this.setupFavoritesEvents();
    
    // Setup user menu events
    this.setupUserMenuEvents();
    
    // Setup main menu events
    this.setupMainMenuEvents();
  }

  /**
   * Setup cart events
   */
  setupCartEvents() {
    const cartButtons = document.querySelectorAll('[data-action="open-cart"]');
    cartButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.openCart();
      });
    });

    const closeCartButtons = document.querySelectorAll('[data-action="close-cart"]');
    closeCartButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.closeCart();
      });
    });
  }

  /**
   * Setup favorites events
   */
  setupFavoritesEvents() {
    const favoriteButtons = document.querySelectorAll('[data-action="open-favorites"]');
    favoriteButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.openFavorites();
      });
    });

    const closeFavoritesButtons = document.querySelectorAll('[data-action="close-favorites"]');
    closeFavoritesButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.closeFavorites();
      });
    });
  }

  /**
   * Setup user menu events
   */
  setupUserMenuEvents() {
    const userMenuButtons = document.querySelectorAll('[data-action="open-user-menu"]');
    userMenuButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.openUserMenu();
      });
    });

    const closeUserMenuButtons = document.querySelectorAll('[data-action="close-user-menu"]');
    closeUserMenuButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.closeUserMenu();
      });
    });
  }

  /**
   * Setup main menu events
   */
  setupMainMenuEvents() {
    const mainMenuButtons = document.querySelectorAll('[data-action="open-main-menu"]');
    mainMenuButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.openMainMenu();
      });
    });

    const closeMainMenuButtons = document.querySelectorAll('[data-action="close-main-menu"]');
    closeMainMenuButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.closeMainMenu();
      });
    });
  }

  /**
   * Open cart sidebar
   */
  openCart() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
      sidebar.classList.add('open');
    }
  }

  /**
   * Close cart sidebar
   */
  closeCart() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
      sidebar.classList.remove('open');
    }
  }

  /**
   * Open favorites sidebar
   */
  openFavorites() {
    const sidebar = document.getElementById('favoritesSidebar');
    if (sidebar) {
      sidebar.classList.add('open');
    }
  }

  /**
   * Close favorites sidebar
   */
  closeFavorites() {
    const sidebar = document.getElementById('favoritesSidebar');
    if (sidebar) {
      sidebar.classList.remove('open');
    }
  }

  /**
   * Open user menu
   */
  openUserMenu() {
    const menu = document.getElementById('userMenu');
    if (menu) {
      menu.classList.add('open');
    }
  }

  /**
   * Close user menu
   */
  closeUserMenu() {
    const menu = document.getElementById('userMenu');
    if (menu) {
      menu.classList.remove('open');
    }
  }

  /**
   * Open main menu
   */
  openMainMenu() {
    const menu = document.getElementById('mainMenuSidebar');
    if (menu) {
      menu.classList.add('open');
    }
  }

  /**
   * Close main menu
   */
  closeMainMenu() {
    const menu = document.getElementById('mainMenuSidebar');
    if (menu) {
      menu.classList.remove('open');
    }
  }

  /**
   * Show navigation error
   */
  showNavigationError() {
    if (this.navPlaceholder) {
      this.navPlaceholder.innerHTML = `
        <div class="navigation-error">
          <p>حدث خطأ في تحميل شريط التنقل</p>
          <button onclick="location.reload()">إعادة تحميل الصفحة</button>
        </div>
      `;
    }
  }

  /**
   * Navigate to page
   * @param {string} path - Page path
   */
  navigateTo(path) {
    window.location.href = path;
  }

  /**
   * Get current page path
   * @returns {string} - Current page path
   */
  getCurrentPath() {
    return window.location.pathname;
  }

  /**
   * Check if current page matches path
   * @param {string} path - Path to check
   * @returns {boolean} - Whether current page matches path
   */
  isCurrentPage(path) {
    return this.getCurrentPath() === path;
  }
} 