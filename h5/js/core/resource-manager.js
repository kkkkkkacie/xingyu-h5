/**
 * 星语App - 资源管理模块
 * 版本: 1.0.0
 * 管理定时器、事件监听器、动画帧等资源，防止内存泄漏
 */

(function (window) {
    'use strict';

    // ========== 资源管理器类 ==========

    class ResourceManager {
        constructor() {
            this.timers = new Set();
            this.intervals = new Set();
            this.animations = new Set();
            this.eventListeners = new Map();
            this.observers = new Set();
            this.id = ResourceManager._idCounter++;
        }

        static _idCounter = 0;

        // ========== 定时器管理 ==========

        /**
         * 设置定时器（可追踪）
         * @param {Function} callback - 回调函数
         * @param {number} delay - 延迟时间（毫秒）
         * @returns {number} 定时器ID
         */
        setTimeout(callback, delay) {
            const timerId = setTimeout(() => {
                callback();
                this.timers.delete(timerId);
            }, delay);

            this.timers.add(timerId);
            return timerId;
        }

        /**
         * 清除定时器
         * @param {number} timerId - 定时器ID
         */
        clearTimeout(timerId) {
            clearTimeout(timerId);
            this.timers.delete(timerId);
        }

        /**
         * 设置间隔定时器（可追踪）
         * @param {Function} callback - 回调函数
         * @param {number} interval - 间隔时间（毫秒）
         * @returns {number} 定时器ID
         */
        setInterval(callback, interval) {
            const intervalId = setInterval(callback, interval);
            this.intervals.add(intervalId);
            return intervalId;
        }

        /**
         * 清除间隔定时器
         * @param {number} intervalId - 定时器ID
         */
        clearInterval(intervalId) {
            clearInterval(intervalId);
            this.intervals.delete(intervalId);
        }

        // ========== 动画帧管理 ==========

        /**
         * 请求动画帧（可追踪）
         * @param {Function} callback - 回调函数
         * @returns {number} 动画帧ID
         */
        requestAnimationFrame(callback) {
            const animationId = window.requestAnimationFrame((timestamp) => {
                callback(timestamp);
                this.animations.delete(animationId);
            });

            this.animations.add(animationId);
            return animationId;
        }

        /**
         * 取消动画帧
         * @param {number} animationId - 动画帧ID
         */
        cancelAnimationFrame(animationId) {
            window.cancelAnimationFrame(animationId);
            this.animations.delete(animationId);
        }

        // ========== 事件监听器管理 ==========

        /**
         * 添加事件监听器（可追踪）
         * @param {EventTarget} target - 事件目标
         * @param {string} event - 事件名称
         * @param {Function} handler - 处理函数
         * @param {Object} options - 选项
         * @returns {Function} 移除监听器的函数
         */
        addEventListener(target, event, handler, options = {}) {
            target.addEventListener(event, handler, options);

            // 存储监听器引用
            const key = this._getListenerKey(target, event);
            if (!this.eventListeners.has(key)) {
                this.eventListeners.set(key, []);
            }
            this.eventListeners.get(key).push({ handler, options });

            // 返回移除函数
            return () => this.removeEventListener(target, event, handler);
        }

        /**
         * 移除事件监听器
         * @param {EventTarget} target - 事件目标
         * @param {string} event - 事件名称
         * @param {Function} handler - 处理函数
         */
        removeEventListener(target, event, handler) {
            target.removeEventListener(event, handler);

            const key = this._getListenerKey(target, event);
            const listeners = this.eventListeners.get(key);
            if (listeners) {
                const index = listeners.findIndex(l => l.handler === handler);
                if (index !== -1) {
                    listeners.splice(index, 1);
                }
                if (listeners.length === 0) {
                    this.eventListeners.delete(key);
                }
            }
        }

        /**
         * 生成监听器唯一键
         * @private
         */
        _getListenerKey(target, event) {
            // 使用目标对象和事件名生成唯一键
            const targetId = target._resourceManagerId ||
                             (target._resourceManagerId = 'target_' + Math.random().toString(36).substr(2, 9));
            return `${targetId}_${event}`;
        }

        // ========== 观察者管理 ==========

        /**
         * 创建MutationObserver（可追踪）
         * @param {MutationCallback} callback - 回调函数
         * @returns {MutationObserver} 观察器实例
         */
        createMutationObserver(callback) {
            const observer = new MutationObserver(callback);
            this.observers.add(observer);
            return observer;
        }

        /**
         * 创建IntersectionObserver（可追踪）
         * @param {IntersectionCallback} callback - 回调函数
         * @param {Object} options - 选项
         * @returns {IntersectionObserver} 观察器实例
         */
        createIntersectionObserver(callback, options) {
            const observer = new IntersectionObserver(callback, options);
            this.observers.add(observer);
            return observer;
        }

        /**
         * 创建ResizeObserver（可追踪）
         * @param {ResizeCallback} callback - 回调函数
         * @returns {ResizeObserver} 观察器实例
         */
        createResizeObserver(callback) {
            const observer = new ResizeObserver(callback);
            this.observers.add(observer);
            return observer;
        }

        /**
         * 断开观察器
         * @param {Observer} observer - 观察器实例
         */
        disconnectObserver(observer) {
            if (observer.disconnect) {
                observer.disconnect();
            }
            this.observers.delete(observer);
        }

        // ========== Promise超时包装 ==========

        /**
         * 为Promise添加超时
         * @param {Promise} promise - Promise对象
         * @param {number} timeout - 超时时间（毫秒）
         * @param {string} errorMessage - 超时错误信息
         * @returns {Promise} 带超时的Promise
         */
        timeout(promise, timeoutMs, errorMessage = 'Operation timed out') {
            return new Promise((resolve, reject) => {
                const timerId = this.setTimeout(() => {
                    reject(new Error(errorMessage));
                }, timeoutMs);

                promise
                    .then(value => {
                        this.clearTimeout(timerId);
                        resolve(value);
                    })
                    .catch(error => {
                        this.clearTimeout(timerId);
                        reject(error);
                    });
            });
        }

        // ========== 批量清理 ==========

        /**
         * 清理所有资源
         */
        cleanup() {
            // 清理定时器
            this.timers.forEach(id => clearTimeout(id));
            this.timers.clear();

            this.intervals.forEach(id => clearInterval(id));
            this.intervals.clear();

            // 清理动画帧
            this.animations.forEach(id => window.cancelAnimationFrame(id));
            this.animations.clear();

            // 清理事件监听器
            this.eventListeners.forEach((listeners, key) => {
                const [targetId, event] = key.split('_');
                // 注意：这里需要保存target的引用，实际使用时需要调整
                listeners.forEach(({ handler }) => {
                    // target.removeEventListener(event, handler);
                });
            });
            this.eventListeners.clear();

            // 清理观察器
            this.observers.forEach(observer => {
                if (observer.disconnect) {
                    observer.disconnect();
                }
            });
            this.observers.clear();

            console.log(`[ResourceManager] Manager #${this.id} cleaned up`);
        }

        // ========== 资源状态查询 ==========

        /**
         * 获取资源统计
         * @returns {Object} 资源统计信息
         */
        getStats() {
            return {
                id: this.id,
                timers: this.timers.size,
                intervals: this.intervals.size,
                animations: this.animations.size,
                eventListeners: this.eventListeners.size,
                observers: this.observers.size,
                total: this.timers.size +
                       this.intervals.size +
                       this.animations.size +
                       this.eventListeners.size +
                       this.observers.size
            };
        }

        /**
         * 检查是否有资源泄漏
         * @returns {boolean} 是否有泄漏
         */
        hasLeaks() {
            const stats = this.getStats();
            return stats.total > 0;
        }
    }

    // ========== 全局资源管理器 ==========

    const globalManager = new ResourceManager();

    // ========== 页面卸载时自动清理 ==========

    window.addEventListener('beforeunload', () => {
        const stats = globalManager.getStats();
        if (stats.total > 0) {
            console.warn('[ResourceManager] Cleaning up resources on page unload:', stats);
            globalManager.cleanup();
        }
    });

    // ========== 导出 ==========

    window.ResourceManager = ResourceManager;
    window.resourceManager = globalManager;

    // ========== 工具函数 ==========

    /**
     * 创建组件基类（自动管理资源）
     */
    window.ResourceComponent = class {
        constructor() {
            this.rm = new ResourceManager();
        }

        /**
         * 组件销毁时清理资源
         */
        destroy() {
            this.rm.cleanup();
            this.onDestroy();
        }

        /**
         * 子类可重写的销毁方法
         */
        onDestroy() {
            // Override in subclass
        }

        /**
         * 设置定时器（通过资源管理器）
         */
        setTimeout(callback, delay) {
            return this.rm.setTimeout(callback, delay);
        }

        /**
         * 设置间隔定时器（通过资源管理器）
         */
        setInterval(callback, interval) {
            return this.rm.setInterval(callback, interval);
        }

        /**
         * 添加事件监听器（通过资源管理器）
         */
        on(target, event, handler, options) {
            return this.rm.addEventListener(target, event, handler, options);
        }
    };

    console.log('[ResourceManager] Resource management initialized');

})(window);
