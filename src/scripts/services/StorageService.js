export class StorageService {
  constructor() {
    this.prefix = 'onlypart_';
  }

  set(key, value) {
    try {
      localStorage.setItem(this.prefix + key, value);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  get(key) {
    try {
      return localStorage.getItem(this.prefix + key);
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }

  remove(key) {
    try {
      localStorage.removeItem(this.prefix + key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }

  setObject(key, object) {
    this.set(key, JSON.stringify(object));
  }

  getObject(key) {
    const data = this.get(key);
    return data ? JSON.parse(data) : null;
  }
}
