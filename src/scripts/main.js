// Main application entry point
import '../styles/main.scss';
import { Cart } from './components/Cart';
import { Favorites } from './components/Favorites';
import { UserMenu } from './components/UserMenu';
import { Navigation } from './components/Navigation';
import { StorageService } from './services/StorageService';
import { AuthService } from './services/AuthService';

class OnlyPartApp {
  constructor() {
    this.cart = new Cart();
    this.favorites = new Favorites();
    this.userMenu = new UserMenu();
    this.navigation = new Navigation();
    this.storageService = new StorageService();
    this.authService = new AuthService();
    
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadInitialData();
    this.setupNavigation();
  }

  setupEventListeners() {
    // Global event listeners
    document.addEventListener('DOMContentLoaded', () => {
      this.cart.initialize();
      this.favorites.initialize();
      this.userMenu.initialize();
      this.navigation.initialize();
    });

    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.refreshData();
      }
    });
  }

  loadInitialData() {
    this.cart.loadFromStorage();
    this.favorites.loadFromStorage();
    this.authService.checkAuthStatus();
  }

  setupNavigation() {
    this.navigation.setupRouting();
    this.navigation.setupResponsiveMenu();
  }

  refreshData() {
    this.cart.refresh();
    this.favorites.refresh();
    this.userMenu.refresh();
  }
}

// Initialize the application
const app = new OnlyPartApp();
export default app;
