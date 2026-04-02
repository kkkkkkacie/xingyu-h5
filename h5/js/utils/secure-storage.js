/**
 * 星语H5 - 安全存储模块
 * @version v2.3.0
 * @description 提供加密的本地存储功能
 */

(function (window) {
    'use strict';

    // ============================================
    // 配置
    // ============================================
    const CONFIG = {
        PREFIX: 'xingyu:',
        ENCRYPTION_KEY: 'xingyu-secure-key-v1', // TODO: 前端密钥仅用于基本混淆，非真正加密。敏感数据不应仅依赖前端存储
        SALT_LENGTH: 16
    };

    // ============================================
    // 加密工具
    // ============================================

    /**
     * 简单的XOR加密（适用于前端轻量加密）
     * 对于更高安全性需求，应使用Web Crypto API
     */
    function xorEncrypt(text, key) {
        let result = '';
        for (let i = 0; i < text.length; i++) {
            result += String.fromCharCode(
                text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
            );
        }
        return result;
    }

    /**
     * Base64编码
     */
    function base64Encode(str) {
        try {
            return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
                return String.fromCharCode('0x' + p1);
            }));
        } catch (e) {
            return btoa(str);
        }
    }

    /**
     * Base64解码
     */
    function base64Decode(str) {
        try {
            return decodeURIComponent(atob(str).split('').map(c => {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
        } catch (e) {
            return atob(str);
        }
    }

    /**
     * 加密数据
     */
    function encrypt(data) {
        try {
            const jsonStr = JSON.stringify(data);
            const encrypted = xorEncrypt(jsonStr, CONFIG.ENCRYPTION_KEY);
            return base64Encode(encrypted);
        } catch (error) {
            console.error('[SecureStorage] Encryption failed:', error);
            return null;
        }
    }

    /**
     * 解密数据
     */
    function decrypt(encryptedData) {
        try {
            const decoded = base64Decode(encryptedData);
            const decrypted = xorEncrypt(decoded, CONFIG.ENCRYPTION_KEY);
            return JSON.parse(decrypted);
        } catch (error) {
            console.error('[SecureStorage] Decryption failed:', error);
            return null;
        }
    }

    // ============================================
    // 安全存储类
    // ============================================

    class SecureStorage {
        constructor(storage = localStorage) {
            this.storage = storage;
            this.memoryCache = new Map();
        }

        /**
         * 获取完整key
         */
        _getKey(key) {
            return CONFIG.PREFIX + key;
        }

        /**
         * 设置加密数据
         */
        set(key, value, encrypt = true) {
            const fullKey = this._getKey(key);
            try {
                const data = {
                    value: value,
                    timestamp: Date.now(),
                    encrypted: encrypt
                };

                if (encrypt) {
                    const encryptedData = encrypt(data);
                    if (encryptedData) {
                        this.storage.setItem(fullKey, encryptedData);
                        this.memoryCache.set(fullKey, data);
                        return true;
                    }
                    return false;
                }
                this.storage.setItem(fullKey, JSON.stringify(data));
                this.memoryCache.set(fullKey, data);
                return true;

            } catch (error) {
                console.error('[SecureStorage] Set failed:', error);
                return false;
            }
        }

        /**
         * 获取解密数据
         */
        get(key, defaultValue = null) {
            const fullKey = this._getKey(key);

            // 先检查内存缓存
            if (this.memoryCache.has(fullKey)) {
                return this.memoryCache.get(fullKey).value;
            }

            try {
                const stored = this.storage.getItem(fullKey);
                if (!stored) return defaultValue;

                let data;
                // 尝试解密
                const decrypted = decrypt(stored);
                if (decrypted && decrypted.value !== undefined) {
                    data = decrypted;
                } else {
                    // 尝试直接解析（未加密数据）
                    data = JSON.parse(stored);
                }

                this.memoryCache.set(fullKey, data);
                return data.value !== undefined ? data.value : data;
            } catch (error) {
                console.error('[SecureStorage] Get failed:', error);
                return defaultValue;
            }
        }

        /**
         * 删除数据
         */
        remove(key) {
            const fullKey = this._getKey(key);
            this.storage.removeItem(fullKey);
            this.memoryCache.delete(fullKey);
        }

        /**
         * 检查是否存在
         */
        has(key) {
            const fullKey = this._getKey(key);
            return this.storage.getItem(fullKey) !== null;
        }

        /**
         * 清除所有带前缀的数据
         */
        clear() {
            const keysToRemove = [];
            for (let i = 0; i < this.storage.length; i++) {
                const key = this.storage.key(i);
                if (key && key.startsWith(CONFIG.PREFIX)) {
                    keysToRemove.push(key);
                }
            }
            keysToRemove.forEach(key => {
                this.storage.removeItem(key);
                this.memoryCache.delete(key);
            });
        }

        /**
         * 获取所有keys
         */
        keys() {
            const keys = [];
            for (let i = 0; i < this.storage.length; i++) {
                const key = this.storage.key(i);
                if (key && key.startsWith(CONFIG.PREFIX)) {
                    keys.push(key.substring(CONFIG.PREFIX.length));
                }
            }
            return keys;
        }

        /**
         * 设置带过期时间的数据
         */
        setWithExpiry(key, value, ttlMs, encrypt = true) {
            const fullKey = this._getKey(key);
            const data = {
                value: value,
                timestamp: Date.now(),
                expiry: Date.now() + ttlMs,
                encrypted: encrypt
            };

            if (encrypt) {
                const encryptedData = encrypt(data);
                if (encryptedData) {
                    this.storage.setItem(fullKey, encryptedData);
                    this.memoryCache.set(fullKey, data);
                    return true;
                }
                return false;
            }
            this.storage.setItem(fullKey, JSON.stringify(data));
            this.memoryCache.set(fullKey, data);
            return true;

        }

        /**
         * 获取带过期检查的数据
         */
        getWithExpiry(key, defaultValue = null) {
            const fullKey = this._getKey(key);

            // 检查内存缓存
            if (this.memoryCache.has(fullKey)) {
                const cached = this.memoryCache.get(fullKey);
                if (cached.expiry && Date.now() > cached.expiry) {
                    this.remove(key);
                    return defaultValue;
                }
                return cached.value;
            }

            const data = this.get(key);
            if (data === null || data === undefined) {
                return defaultValue;
            }

            // 检查是否过期
            try {
                const stored = this.storage.getItem(fullKey);
                let parsed;
                const decrypted = decrypt(stored);
                if (decrypted) {
                    parsed = decrypted;
                } else {
                    parsed = JSON.parse(stored);
                }

                if (parsed.expiry && Date.now() > parsed.expiry) {
                    this.remove(key);
                    return defaultValue;
                }

                return parsed.value !== undefined ? parsed.value : parsed;
            } catch (error) {
                return data;
            }
        }
    }

    // ============================================
    // 创建实例
    // ============================================
    const secureLocalStorage = new SecureStorage(localStorage);
    const secureSessionStorage = new SecureStorage(sessionStorage);

    // ============================================
    // 导出
    // ============================================
    window.SecureStorage = {
        local: secureLocalStorage,
        session: secureSessionStorage,
        SecureStorage: SecureStorage
    };

    // 兼容Xingyu命名空间
    if (window.Xingyu) {
        window.Xingyu.SecureStorage = window.SecureStorage;
    }

    console.log('[SecureStorage] 安全存储模块已加载');

})(window);
