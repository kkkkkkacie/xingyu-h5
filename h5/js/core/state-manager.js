/**
 * 星语H5 - 轻量级状态管理器
 *
 * 提供统一的应用状态管理，支持响应式更新
 * 类似Redux的简化实现
 *
 * @module Xingyu.StateManager
 * @version 1.0.0
 */

(function () {
    'use strict';

    // ==================== 配置 ====================

    const CONFIG = {
        // 是否启用持久化
        persist: true,
        // 持久化存储键前缀
        storagePrefix: 'xingyu:state:',
        // 是否启用中间件
        enableMiddleware: true
    };

    // ==================== 状态存储 ====================

    let state = {};
    const listeners = new Map();
    const middleware = [];

    // ==================== 核心API ====================

    /**
     * 初始化状态管理器
     * @param {Object} initialState - 初始状态
     * @param {Object} options - 配置选项
     *
     * @example
     * Xingyu.StateManager.init({
     *     user: { name: '', birthday: '' },
     *     ui: { theme: 'light', loading: false },
     *     history: []
     * });
     */
    function init(initialState = {}, options = {}) {
        Object.assign(CONFIG, options);

        // 尝试从LocalStorage恢复状态
        if (CONFIG.persist) {
            const restored = restoreState();
            state = { ...initialState, ...restored };
        } else {
            state = { ...initialState };
        }

        return state;
    }

    /**
     * 获取当前状态
     * @param {string} key - 可选，状态键路径（如 'user.name'）
     * @returns {*} 状态值或整个状态对象
     *
     * @example
     * // 获取整个状态
     * const allState = Xingyu.StateManager.getState();
     *
     * @example
     * // 获取嵌套值
     * const name = Xingyu.StateManager.getState('user.name');
     */
    function getState(key) {
        if (!key) {
            return { ...state };
        }

        // 支持点号分隔的路径
        const keys = key.split('.');
        let value = state;

        for (const k of keys) {
            if (value && typeof value === 'object') {
                value = value[k];
            } else {
                return undefined;
            }
        }

        return value;
    }

    /**
     * 更新状态
     * @param {string|Object} key - 状态键或部分状态对象
     * @param {*} value - 新值（当key为字符串时）
     *
     * @example
     * // 方式1：直接更新
     * Xingyu.StateManager.setState('user.name', '张三');
     *
     * @example
     * // 方式2：批量更新
     * Xingyu.StateManager.setState({
     *     user: { name: '张三' },
     *     ui: { loading: true }
     * });
     *
     * @example
     * // 方式3：使用函数更新
     * Xingyu.StateManager.setState('counter', prev => prev + 1);
     */
    function setState(key, value) {
        const prevState = { ...state };
        let newState;

        // 处理不同的调用方式
        if (typeof key === 'object') {
            // 批量更新：setState({ user: {...} })
            newState = { ...state, ...key };
        } else if (typeof key === 'string') {
            // 单个更新：setState('user.name', 'value')
            if (typeof value === 'function') {
                // 函数式更新
                const currentValue = getState(key);
                value = value(currentValue);
            }

            // 深度更新
            newState = { ...state };
            setNestedValue(newState, key, value);
        } else {
            console.warn('StateManager.setState: Invalid arguments');
            return;
        }

        // 执行中间件
        if (CONFIG.enableMiddleware) {
            for (const mw of middleware) {
                const result = mw({ state: prevState, action: { type: 'SET_STATE', payload: newState } });
                if (result) {
                    newState = result;
                }
            }
        }

        state = newState;

        // 持久化状态
        if (CONFIG.persist) {
            persistState();
        }

        // 通知订阅者
        notifyListeners(prevState, state);
    }

    /**
     * 订阅状态变化
     * @param {string|Function} key - 状态键或监听函数
     * @param {Function} listener - 监听函数
     * @returns {Function} 取消订阅函数
     *
     * @example
     * // 订阅特定键
     * const unsubscribe = Xingyu.StateManager.subscribe('user.name', (newValue, oldValue) => {
     *     console.log('用户名变化:', oldValue, '->', newValue);
     * });
     *
     * @example
     * // 订阅整个状态
     * Xingyu.StateManager.subscribe((newState, oldState) => {
     *     console.log('状态变化:', oldState, '->', newState);
     * });
     */
    function subscribe(key, listener) {
        if (typeof listener !== 'function') {
            // 监听整个状态
            listener = key;
            key = null;
        }

        const id = Symbol('listener');
        listeners.set(id, { key, listener });

        // 返回取消订阅函数
        return function unsubscribe() {
            listeners.delete(id);
        };
    }

    /**
     * 重置状态
     * @param {Object} newState - 新状态（可选，默认为初始状态）
     *
     * @example
     * Xingyu.StateManager.reset();
     *
     * @example
     * Xingyu.StateManager.reset({ user: { name: '' } });
     */
    function reset(newState) {
        const prevState = { ...state };
        state = newState || {};

        if (CONFIG.persist) {
            persistState();
        }

        notifyListeners(prevState, state);
    }

    // ==================== 中间件 ====================

    /**
     * 添加中间件
     * @param {Function} middleware - 中间件函数
     *
     * @example
     * Xingyu.StateManager.useMiddleware(({ state, action }) => {
     *     console.log('Action:', action.type);
     *     console.log('Previous State:', state);
     * });
     */
    function useMiddleware(mw) {
        if (typeof mw === 'function') {
            middleware.push(mw);
        }
    }

    // ==================== 工具函数 ====================

    /**
     * 设置嵌套值
     * @private
     */
    function setNestedValue(obj, key, value) {
        const keys = key.split('.');
        const lastKey = keys.pop();

        let target = obj;
        for (const k of keys) {
            if (!(k in target) || typeof target[k] !== 'object') {
                target[k] = {};
            }
            target = target[k];
        }

        target[lastKey] = value;
    }

    /**
     * 通知监听器
     * @private
     */
    function notifyListeners(prevState, newState) {
        listeners.forEach(({ key, listener }) => {
            if (key) {
                // 检查特定键是否变化
                const prevValue = getNestedValue(prevState, key);
                const newValue = getNestedValue(newState, key);

                if (prevValue !== newValue) {
                    listener(newValue, prevValue);
                }
            } else {
                // 整个状态变化
                listener(newState, prevState);
            }
        });
    }

    /**
     * 获取嵌套值
     * @private
     */
    function getNestedValue(obj, key) {
        const keys = key.split('.');
        let value = obj;

        for (const k of keys) {
            if (value && typeof value === 'object') {
                value = value[k];
            } else {
                return undefined;
            }
        }

        return value;
    }

    /**
     * 持久化状态到LocalStorage
     * @private
     */
    function persistState() {
        try {
            const serialized = JSON.stringify(state);
            localStorage.setItem(CONFIG.storagePrefix + 'app', serialized);
        } catch (e) {
            console.warn('StateManager: Failed to persist state', e);
        }
    }

    /**
     * 从LocalStorage恢复状态
     * @private
     */
    function restoreState() {
        try {
            const serialized = localStorage.getItem(CONFIG.storagePrefix + 'app');
            if (serialized) {
                return JSON.parse(serialized);
            }
        } catch (e) {
            console.warn('StateManager: Failed to restore state', e);
        }
        return {};
    }

    // ==================== 导出API ====================

    const StateManager = Object.freeze({
        // 核心方法
        init,
        getState,
        setState,
        subscribe,
        reset,

        // 中间件
        useMiddleware
    });

    // 导出到全局命名空间
    if (typeof window !== 'undefined') {
        window.Xingyu = window.Xingyu || {};
        window.Xingyu.StateManager = StateManager;
    }

    // 导出给Node.js（用于测试）
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = StateManager;
    }

})();
