type Value = string | number | boolean | object | Array<string> | null;
class LocalStorageUtil {
  /**
   * 获取存储项
   * @param key 存储键名
   * @returns 存储值，如果不存在则返回null
   */
  static get(key: string) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error getting item from localStorage: ${error}`);
      return null;
    }
  }

  /**
   * 设置存储项
   * @param key 存储键名
   * @param value 存储值
   */
  static set(key: string, value: Value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting item to localStorage: ${error}`);
    }
  }

  /**
   * 移除存储项
   * @param key 存储键名
   */
  static remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item from localStorage: ${error}`);
    }
  }

  /**
   * 清空所有存储项
   */
  static clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.error(`Error clearing localStorage: ${error}`);
    }
  }
}

export default LocalStorageUtil;
