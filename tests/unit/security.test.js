/**
 * 安全模块单元测试
 */

var Xingyu = global.Xingyu || {};

if (!Xingyu.Security) {
    const fs = require('fs');
    const path = require('path');
    const secJsPath = path.resolve(__dirname, '../../h5/js/utils/security.js');
    const code = fs.readFileSync(secJsPath, 'utf8');
    eval(code);
}

const Security = Xingyu.Security;

describe('Xingyu.Security - 安全模块', () => {

    describe('escapeHTML', () => {

        test('应该转义 < 和 >', () => {
            expect(Security.escapeHTML('<script>')).toBe('&lt;script&gt;');
        });

        test('应该转义 &', () => {
            expect(Security.escapeHTML('a & b')).toBe('a &amp; b');
        });

        test('应该转义双引号', () => {
            expect(Security.escapeHTML('"hello"')).toBe('&quot;hello&quot;');
        });

        test('应该转义单引号', () => {
            expect(Security.escapeHTML("it's")).toBe("it&#039;s");
        });

        test('应该转义斜杠', () => {
            expect(Security.escapeHTML('</script>')).toBe('&lt;&#x2F;script&gt;');
        });

        test('空值应该返回空字符串', () => {
            expect(Security.escapeHTML('')).toBe('');
            expect(Security.escapeHTML(null)).toBe('');
            expect(Security.escapeHTML(undefined)).toBe('');
        });

        test('非字符串应该返回空字符串', () => {
            expect(Security.escapeHTML(123)).toBe('');
        });

        test('普通文本不应该被修改', () => {
            expect(Security.escapeHTML('Hello World')).toBe('Hello World');
            expect(Security.escapeHTML('你好世界')).toBe('你好世界');
        });
    });

    describe('sanitizeHTML', () => {

        test('应该移除script标签', () => {
            const result = Security.sanitizeHTML('<script>alert("xss")</script><p>Hello</p>');
            expect(result).not.toContain('<script>');
            expect(result).toContain('Hello');
        });

        test('应该移除事件处理器', () => {
            const result = Security.sanitizeHTML('<div onclick="alert(1)">Click</div>');
            expect(result).not.toContain('onclick');
        });

        test('应该移除javascript:协议', () => {
            const result = Security.sanitizeHTML('<a href="javascript:alert(1)">Link</a>');
            expect(result).not.toContain('javascript:');
        });

        test('空值应该返回空字符串', () => {
            expect(Security.sanitizeHTML('')).toBe('');
            expect(Security.sanitizeHTML(null)).toBe('');
        });

        test('非字符串应该返回空字符串', () => {
            expect(Security.sanitizeHTML(42)).toBe('');
        });
    });

    describe('isValidURL', () => {

        test('应该允许https', () => {
            expect(Security.isValidURL('https://example.com')).toBe(true);
        });

        test('应该允许http', () => {
            expect(Security.isValidURL('http://example.com')).toBe(true);
        });

        test('应该允许mailto', () => {
            expect(Security.isValidURL('mailto:test@example.com')).toBe(true);
        });

        test('应该允许tel', () => {
            expect(Security.isValidURL('tel:+1234567890')).toBe(true);
        });

        test('应该拒绝javascript:', () => {
            expect(Security.isValidURL('javascript:alert(1)')).toBe(false);
        });

        test('应该拒绝无效URL', () => {
            expect(Security.isValidURL('not-a-url')).toBe(false);
        });

        test('空值应该返回false', () => {
            expect(Security.isValidURL('')).toBe(false);
            expect(Security.isValidURL(null)).toBe(false);
        });
    });

    describe('sanitizeURL', () => {

        test('javascript: 应该返回 null', () => {
            expect(Security.sanitizeURL('javascript:alert(1)')).toBeNull();
        });

        test('vbscript: 应该返回 null', () => {
            expect(Security.sanitizeURL('vbscript:msgbox(1)')).toBeNull();
        });

        test('data: 应该返回 null', () => {
            expect(Security.sanitizeURL('data:text/html,<script>alert(1)</script>')).toBeNull();
        });

        test('正常URL应该原样返回', () => {
            expect(Security.sanitizeURL('https://example.com')).toBe('https://example.com');
        });

        test('空值应该返回null', () => {
            expect(Security.sanitizeURL('')).toBeNull();
            expect(Security.sanitizeURL(null)).toBeNull();
        });
    });

    describe('validateDate', () => {

        test('应该接受有效日期', () => {
            const result = Security.validateDate('2000-01-15');
            expect(result.valid).toBe(true);
            expect(result.error).toBeNull();
        });

        test('应该拒绝空值', () => {
            const result = Security.validateDate('');
            expect(result.valid).toBe(false);
        });

        test('应该拒绝错误格式', () => {
            const result = Security.validateDate('2000/01/15');
            expect(result.valid).toBe(false);
        });

        test('应该拒绝未来日期', () => {
            const future = new Date();
            future.setFullYear(future.getFullYear() + 1);
            const dateStr = future.toISOString().split('T')[0];
            const result = Security.validateDate(dateStr);
            expect(result.valid).toBe(false);
        });

        test('应该拒绝无效月份', () => {
            const result = Security.validateDate('2000-13-01');
            expect(result.valid).toBe(false);
        });

        test('应该拒绝无效日期', () => {
            const result = Security.validateDate('2000-02-30');
            expect(result.valid).toBe(false);
        });

        test('应该处理闰年2月29日', () => {
            expect(Security.validateDate('2000-02-29').valid).toBe(true);
        });

        test('应该拒绝非闰年2月29日', () => {
            expect(Security.validateDate('2023-02-29').valid).toBe(false);
        });
    });

    describe('validateGender', () => {

        test('应该接受男', () => {
            expect(Security.validateGender('男').valid).toBe(true);
        });

        test('应该接受女', () => {
            expect(Security.validateGender('女').valid).toBe(true);
        });

        test('应该拒绝其他值', () => {
            expect(Security.validateGender('未知').valid).toBe(false);
            expect(Security.validateGender('').valid).toBe(false);
            expect(Security.validateGender(null).valid).toBe(false);
        });
    });

    describe('validateBirthHour', () => {

        test('应该接受0-11', () => {
            expect(Security.validateBirthHour(0).valid).toBe(true);
            expect(Security.validateBirthHour(5).valid).toBe(true);
            expect(Security.validateBirthHour(11).valid).toBe(true);
        });

        test('应该接受空字符串', () => {
            expect(Security.validateBirthHour('').valid).toBe(true);
            expect(Security.validateBirthHour(null).valid).toBe(true);
        });

        test('应该拒绝超出范围', () => {
            expect(Security.validateBirthHour(12).valid).toBe(false);
            expect(Security.validateBirthHour(-1).valid).toBe(false);
        });
    });

    describe('validateText', () => {

        test('应该接受有效文本', () => {
            const result = Security.validateText('Hello');
            expect(result.valid).toBe(true);
            expect(result.sanitized).toBeDefined();
        });

        test('应该拒绝空文本', () => {
            const result = Security.validateText('');
            expect(result.valid).toBe(false);
        });

        test('应该允许空文本当allowEmpty=true', () => {
            const result = Security.validateText('', { allowEmpty: true });
            expect(result.valid).toBe(true);
        });

        test('应该限制最大长度', () => {
            const result = Security.validateText('A'.repeat(501), { maxLength: 500 });
            expect(result.valid).toBe(false);
        });
    });

    describe('validateUserInfo', () => {

        test('应该接受完整的用户信息', () => {
            const result = Security.validateUserInfo({
                birthDate: '2000-01-15',
                gender: '女',
                birthHour: '3'
            });
            expect(result.valid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        test('应该收集所有错误', () => {
            const result = Security.validateUserInfo({
                birthDate: 'invalid',
                gender: 'unknown',
                birthHour: '99'
            });
            expect(result.valid).toBe(false);
            expect(result.errors.length).toBeGreaterThan(0);
        });
    });

    describe('validateInput', () => {

        test('应该检查最大长度', () => {
            const result = Security.validateInput('abc', { maxLength: 2 });
            expect(result.valid).toBe(false);
        });

        test('应该检查最小长度', () => {
            const result = Security.validateInput('a', { minLength: 3 });
            expect(result.valid).toBe(false);
        });

        test('应该检查正则模式', () => {
            const result = Security.validateInput('abc123', { pattern: /^[a-z]+$/ });
            expect(result.valid).toBe(false);
        });

        test('应该检查禁止内容', () => {
            const result = Security.validateInput('hello forbidden world', { forbidden: ['forbidden'] });
            expect(result.valid).toBe(false);
        });

        test('有效输入应该通过', () => {
            const result = Security.validateInput('hello', { maxLength: 10, minLength: 3 });
            expect(result.valid).toBe(true);
        });
    });

    describe('containsSuspiciousContent', () => {

        test('应该检测script标签', () => {
            expect(Security.containsSuspiciousContent('<script>alert(1)</script>')).toBe(true);
        });

        test('应该检测javascript:', () => {
            expect(Security.containsSuspiciousContent('href="javascript:alert(1)"')).toBe(true);
        });

        test('应该检测事件处理器', () => {
            expect(Security.containsSuspiciousContent('onclick="alert(1)"')).toBe(true);
        });

        test('应该检测iframe', () => {
            expect(Security.containsSuspiciousContent('<iframe src="evil.com">')).toBe(true);
        });

        test('普通文本不应该被标记', () => {
            expect(Security.containsSuspiciousContent('Hello World 你好')).toBe(false);
        });

        test('空值应该返回false', () => {
            expect(Security.containsSuspiciousContent('')).toBe(false);
            expect(Security.containsSuspiciousContent(null)).toBe(false);
        });
    });

    describe('数据加密（混淆）', () => {

        test('obfuscateData 应该返回非原值', () => {
            const data = 'hello world';
            const obfuscated = Security.obfuscateData(data);
            expect(obfuscated).not.toBe(data);
        });

        test('deobfuscateData 应该还原原始数据', () => {
            const data = '测试数据 123';
            const obfuscated = Security.obfuscateData(data);
            const restored = Security.deobfuscateData(obfuscated);
            expect(restored).toBe(data);
        });

        test('应该处理中文字符', () => {
            const data = '你好世界，这是一段测试';
            expect(Security.deobfuscateData(Security.obfuscateData(data))).toBe(data);
        });

        test('应该处理特殊字符', () => {
            const data = '{"key": "value", "num": 42}';
            expect(Security.deobfuscateData(Security.obfuscateData(data))).toBe(data);
        });
    });

    describe('SecureData (localStorage)', () => {

        test('saveSecureData 和 getSecureData 应该配对', () => {
            Security.saveSecureData('test-key', { name: 'test', value: 42 });
            const result = Security.getSecureData('test-key');
            expect(result).toEqual({ name: 'test', value: 42 });
            localStorage.removeItem('test-key');
        });

        test('不存在的key应该返回null', () => {
            const result = Security.getSecureData('non-existent-key-12345');
            expect(result).toBeNull();
        });

        test('加密模式应该也能还原', () => {
            Security.saveSecureData('test-encrypt', 'secret data', true);
            const result = Security.getSecureData('test-encrypt', true);
            expect(result).toBe('secret data');
            localStorage.removeItem('test-encrypt');
        });
    });

    describe('DOM 安全操作', () => {

        beforeEach(() => {
            document.body.innerHTML = '<div id="test-el"></div>';
        });

        afterEach(() => {
            document.body.innerHTML = '';
        });

        test('setSafeHTML 应该清理内容', () => {
            const el = document.getElementById('test-el');
            Security.setSafeHTML(el, '<script>alert(1)</script><p>Safe</p>');
            expect(el.innerHTML).not.toContain('<script>');
            expect(el.textContent).toContain('Safe');
        });

        test('setTextContent 应该安全设置文本', () => {
            const el = document.getElementById('test-el');
            Security.setTextContent(el, '<script>alert(1)</script>');
            expect(el.innerHTML).not.toContain('<script>');
            expect(el.textContent).toBe('<script>alert(1)</script>');
        });

        test('setAttribute 应该拒绝事件处理器', () => {
            const el = document.getElementById('test-el');
            Security.setAttribute(el, 'onclick', 'alert(1)');
            expect(el.getAttribute('onclick')).toBeNull();
        });

        test('setAttribute 应该清理危险URL', () => {
            const el = document.getElementById('test-el');
            Security.setAttribute(el, 'href', 'javascript:alert(1)');
            expect(el.getAttribute('href')).toBeNull();
        });

        test('setAttribute 应该允许安全URL', () => {
            const el = document.getElementById('test-el');
            Security.setAttribute(el, 'href', 'https://example.com');
            expect(el.getAttribute('href')).toBe('https://example.com');
        });

        test('insertAdjacentHTML 应该清理内容', () => {
            const el = document.getElementById('test-el');
            Security.insertAdjacentHTML(el, 'beforeend', '<script>alert(1)</script><p>Safe</p>');
            expect(el.innerHTML).not.toContain('<script>');
        });
    });

    describe('安全策略', () => {

        test('generateCSPTag 应该返回meta标签', () => {
            const tag = Security.generateCSPTag();
            expect(tag).toContain('Content-Security-Policy');
            expect(tag).toContain("<meta");
        });

        test('checkSecuritySupport 应该返回对象', () => {
            const support = Security.checkSecuritySupport();
            expect(typeof support.localStorage).toBe('boolean');
            expect(typeof support.https).toBe('boolean');
            expect(typeof support.cookies).toBe('boolean');
        });
    });

    describe('配置', () => {

        test('应该有ALLOWED_TAGS配置', () => {
            expect(Security.config.ALLOWED_TAGS).toBeInstanceOf(Array);
            expect(Security.config.ALLOWED_TAGS.length).toBeGreaterThan(0);
        });

        test('应该有ALLOWED_ATTR配置', () => {
            expect(Security.config.ALLOWED_ATTR).toBeInstanceOf(Array);
        });
    });
});
