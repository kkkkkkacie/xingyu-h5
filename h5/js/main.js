/**
 * 星语H5 - 统一入口文件
 * @version v2.3.0
 * @description 用于Vite构建的ES模块入口，按依赖顺序加载所有模块
 *
 * 注意：此文件仅用于Vite构建，传统script加载仍使用index.html中的script标签
 */

// ============================================
// 1. 核心基础设施（必须最先加载）
// ============================================
import './core/error-handler.js';
import './core/resource-manager.js';

// ============================================
// 2. 共享数据和工具
// ============================================
import './utils/shared-metadata.js';
import './core/core.js';
import './utils/ui-helpers.js';
import './utils/common.js';

// ============================================
// 3. 数据模块
// ============================================
import './data/lunar-converter.js';

// ============================================
// 4. 业务逻辑
// ============================================
import './modules/fortune-logic.js';

// ============================================
// 5. 安全模块
// ============================================
import './utils/security.js';

// ============================================
// 6. 性能和缓存工具
// ============================================
import './utils/dom-cache.js';
import './utils/event-manager.js';
import './core/state-manager.js';
import './utils/dynamic-loader.js';
import './utils/data-optimizer.js';

// ============================================
// 7. UI组件
// ============================================
import './components/virtual-list.js';
import './utils/ux-enhancements.js';
import './utils/performance.js';

// ============================================
// 8. 功能模块
// ============================================
import './modules/history-module.js';

// ============================================
// 初始化日志
// ============================================
console.log('✅ 星语H5 v2.3.0 模块已全部加载 (Vite ES Module)');
