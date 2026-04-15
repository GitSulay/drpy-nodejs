export const get_drpy_libs_info = async () => {
    const info = {
        "⚠️ IMPORTANT": [
            "All variables/functions listed below are PRE-INJECTED into the spider VM sandbox.",
            "NEVER redefine or re-implement any of them in your spider source code.",
            "They are globally available — just use them directly."
        ],

        "1. HTTP Request Functions": [
            "request(url, obj?) — Main HTTP request (auto-injects rule.headers, cookie, UA, Referer). Returns HTML string. obj: {headers, method, body, data, timeout, buffer, redirect, encoding, withHeaders, toBase64}",
            "post(url, obj?) — Shortcut for POST request. obj.method is set to 'POST'",
            "req(url, obj?) — Low-level HTTP request (from drpyInject). obj: {data, body, postType, buffer, timeout, redirect, encoding, headers, method, proxy, stream}",
            "reqs — Alias for req with different default config",
            "fetch(url, obj?) — Alias of request (in sandbox via req-extend.js)",
            "getHtml(url) — request() + auto-inject cookie + auto check BaoTa verification. Returns HTML",
            "getCode(url, obj?) — request() + auto check BaoTa verification. Returns HTML",
            "checkHtml(html, url, obj?) — Check and bypass BaoTa (?btwaf=) verification pages",
            "reqCookie(url, obj?, all_cookie?) — Request URL and extract Set-Cookie. Returns {cookie, html}",
            "verifyCode(url) — OCR-based CAPTCHA verification (up to OCR_RETRY attempts). Returns cookie string",
            "cachedRequest(requestFn, host, headers, type) — Cached HTTP request wrapper",
            "batchFetch(urlArray) — Batch concurrent HTTP requests. Returns array of responses",
            "batchExecute(tasks, listener?, successCount?, maxConcurrency?) — Batch execute async tasks with concurrency control. tasks: [{func, param, id}]",
            "XMLHttpRequest — XMLHttpRequest constructor for legacy AJAX usage",
            "responseBase64 — Helper for base64 response handling"
        ],

        "2. HTML/JSON Parsing Functions": [
            "pdfh(html, rule, baseUrl?) — Parse single HTML element via Cheerio rule. Returns string",
            "pd(html, rule, baseUrl?) — Parse URL from HTML element (auto-resolves relative URLs via urljoin). Returns URL string",
            "pdfa(html, rule) — Parse HTML list via Cheerio rule. Returns array of element strings",
            "jsp — jsoup parser instance (new jsoup(host)). Methods: .pdfh(), .pd(), .pdfa(), .pdfl(), .pq(), etc.",
            "jsoup — jsoup class constructor. Usage: new jsoup(host?)",
            "pdfl(html, parse, list_text, list_url, url_key) — Parse list with custom text/URL extraction",
            "pq(html) — Parse HTML into a Cheerio-like queryable object. Returns $(html)",
            "pjfh(html, rule, addUrl?) — JSON path parser (single). Returns value from JSON via path rule",
            "pj(html, rule) — JSON path parser (URL/value). Returns resolved value from JSON",
            "pjfa(html, rule) — JSON path parser (list). Returns array of values from JSON via path rule",
            "jsonpath — JSONPath query library. Usage: jsonpath.query(data, '$.store.book[*].author')",
            "executeParse(input, rule, type?) — Generic parse dispatcher (auto-detects HTML/JSON)",
            "cheerio — Full Cheerio library. Usage: const $ = cheerio.load(html); $('.title').text()"
        ],

        "3. Parsing Rule Syntax": [
            "Format: 'selector;attr1;attr2...' — semicolon-separated, Cheerio-based",
            "Selectors: CSS selectors (e.g. '.list li', '#content a', 'div.stui-vodlist__box')",
            "Attributes: Text (textContent), Html (innerHTML), href (auto URL resolve), src, style, data-*, class, any DOM attribute",
            "Operators: && (nested child), || (fallback/backup), :eq(n) (nth element index), * (match all)",
            "Rule prefix: 'json:' for JSON parsing (uses pj/pjfh/pjfa instead of pdfh/pd/pdfa)",
            "Rule prefix: 'jsp:' forces jsoup parser, 'jq:' forces cheerio $ parser",
            "pdfa example: '.stui-vodlist li;a&&title;.lazyload&&data-original;.pic-text&&Text;a&&href'",
            "pdfh example: 'h1&&Text' or '.content&&Html' or 'a&&href'",
            "pd example: 'a&&href' (auto-resolves relative to HOST)"
        ],

        "4. Encoding/Crypto Functions": [
            "base64Encode(text, urlsafe?) — Encode string to Base64. urlsafe=true for URL-safe Base64",
            "base64Decode(text) — Decode Base64 string to plain text",
            "atob(encoded) — Decode Base64 string (standard Web API)",
            "btoa(text) — Encode string to Base64 (standard Web API)",
            "md5(text) — Calculate MD5 hash of string. Returns hex string",
            "md5X(text) — Alias of md5 (from drpyInject)",
            "aes(mode, encrypt, input, inBase64, key, iv, outBase64) — AES encrypt/decrypt. mode: 'CBC'/'ECB'/'CFB' etc, encrypt: true(encrypt)/false(decrypt)",
            "aesX — Alias of aes",
            "des(mode, encrypt, input, inBase64, key, iv, outBase64) — DES encrypt/decrypt",
            "desX — Alias of des",
            "rsa(mode, pub, encrypt, input, inBase64, key, outBase64) — RSA encrypt/decrypt/sign/verify",
            "rsaX — Alias of rsa",
            "rc4Encrypt(word, key) — RC4 encrypt",
            "rc4Decrypt(word, key) — RC4 decrypt",
            "rc4 — RC4 utility object",
            "rc4_decode(data, key, t) — RC4 decode variant",
            "CryptoJS — Full CryptoJS library. Supports AES, DES, MD5, SHA1, SHA256, HMAC, PBKDF2, etc.",
            "getCryptoJS() — Returns CryptoJS instance (for advanced crypto operations)",
            "JSEncrypt — JSEncrypt library for RSA operations",
            "NODERSA — Node-RSA library for RSA key generation/encrypt/decrypt",
            "forge — node-forge library. Provides RSA, AES, MD5, SHA, HMAC, X.509, TLS, etc."
        ],

        "5. Compression/Encoding Utilities": [
            "gzip(str) — Compress string with gzip, returns Base64-encoded result",
            "ungzip(b64Data) — Decompress Base64-encoded gzip data, returns original string",
            "pako — pako library for zlib inflate/deflate compression",
            "zlib — Node.js zlib module for compression",
            "encodeStr(input, encoding) — Encode string to specified encoding (e.g. 'gbk')",
            "decodeStr(input, encoding) — Decode string from specified encoding",
            "gbkTool — GBK encoding/decoding tool",
            "uint8ArrayToBase64(uint8Arr) — Convert Uint8Array to Base64 string",
            "Utf8ArrayToStr(array) — Convert Uint8Array (UTF-8) to string",
            "urlencode(str) — URL-encode a string",
            "encodeUrl(str) — URL-encode (alias of urlencode)",
            "iconv — iconv-lite library for character encoding conversion"
        ],

        "6. Storage/State Functions": [
            "setItem(key, value) — Save key-value pair to persistent storage (scoped to current source RKEY)",
            "getItem(key, defaultValue?) — Get value from persistent storage (scoped to current source RKEY)",
            "clearItem(key) — Delete a key from persistent storage",
            "local — Low-level storage object. local.get(storage, key), local.set(storage, key, val), local.delete(storage, key)",
            "COOKIE — Cookie manager for cross-request cookie persistence"
        ],

        "7. Context Variables (auto-set per rule)": [
            "⚠️ HOW TO ACCESS 'input' AND 'HOST' DEPENDS ON THE RULE FORM:",
            "  • In 'js:' string rules: input, HOST are injected as GLOBALS — use directly: let html = await request(input);",
            "  • In async function rules: input, HOST are on 'this' ONLY — MUST destructure first: let { input, HOST, pdfa, pdfh, pd } = this;",
            "    NEVER use 'input' or 'HOST' directly in async functions — they are NOT global variables there!",
            "input — Current input URL or content (in js: strings it's global; in async functions it's this.input)",
            "HOST — Current source host URL (in js: strings it's global; in async functions it's this.HOST)",
            "rule — The full rule object of the current spider source. In async functions, 'this' IS the rule (via Proxy), so this.host === rule.host, this.title === rule.title, etc.",
            "MY_URL — Alias for the current input URL (same availability as input)",
            "RKEY — Unique storage key for the current source (auto-generated from rule.title or rule.host, or custom 'key' variable)",
            "module — Empty module object for CommonJS compatibility",
            "exports — Empty exports object for CommonJS compatibility"
        ],

        "8. URL/Path Utilities": [
            "urljoin(base, path) — Join base URL with relative path. Returns absolute URL",
            "urljoin2(base, path) — URL join variant",
            "joinUrl(base, path) — URL join alias",
            "getHome(url) — Extract origin/base URL from a full URL (e.g. 'https://example.com' from 'https://example.com/page')",
            "buildUrl(url, obj) — Build URL with query parameters. obj: {key: value} added as query string",
            "getQuery(url) — Parse query string from URL. Returns object",
            "parseQueryString(query) — Parse query string to object",
            "buildQueryString(params) — Build query string from object",
            "objectToQueryString(params) — Convert object to URL query string",
            "encodeIfContainsSpecialChars(str) — Encode URL if it contains special characters",
            "urlDeal(url) — URL processing/decoration utility",
            "tellIsJx(url) — Check if URL is a解析(解析) URL",
            "URL — Node.js URL class",
            "URLSearchParams — URL search params utility",
            "pathLib — Node.js path module",
            "qs — qs library for query string parsing/stringifying"
        ],

        "9. User-Agent Constants": [
            "MOBILE_UA — Mobile User-Agent string (Android Chrome)",
            "PC_UA — Desktop User-Agent string (Windows Chrome)",
            "UA — Default User-Agent string",
            "UC_UA — UC Browser User-Agent string",
            "IOS_UA — iOS User-Agent string",
            "randomUa — Random UA generator. randomUa.generateUa(count?, options?) — Generate random User-Agent strings"
        ],

        "10. String/Text Utilities": [
            "matchesAll(str, pattern, flatten?) — Global regex match. Returns all matches. flatten=true returns matched strings only",
            "cut(text, start, end, method?, All?) — Extract substring between start and end markers. All=true returns all matches as array",
            "strExtract(content, pattern, groupIndex?) — Extract string using regex pattern. Returns matched group",
            "stringify(obj) — JSON.stringify wrapper",
            "dealJson(html) — Parse JSON from HTML/text, handles JSONP and common wrappers",
            "lrcToSrt(lrcContent) — Convert LRC subtitle format to SRT format",
            "naturalSort(arr) — Natural sort for arrays",
            "string.replaceX(regex, replacement) — Enhanced string replace (supports global, handles edge cases)",
            "string.parseX — Getter property: parse string as JSON5 (safe parse, returns null on error)",
            "string.strip() — Alias of trim() (Python-style)",
            "string.rstrip(chars?) — Right-strip characters (Python-style)"
        ],

        "11. JSON Libraries": [
            "JSON5 — JSON5 library. Supports relaxed JSON parsing (comments, trailing commas, unquoted keys)",
            "JSONbig — json-bigint library for handling big numbers in JSON",
            "JsonBig — Alias of JSONbig"
        ],

        "12. Data Processing Functions": [
            "setResult(d) — Format detail page result (vod data)",
            "setHomeResult(d) — Format home page result",
            "setResult2(d) — Alternative detail result formatter",
            "fixAdM3u8Ai(m3u8Url, m3u8Content, headers?) — Fix ad-injected m3u8 playlists (remove ad segments)",
            "forceOrder(list, key?, flags?) — Force order of array elements",
            "keysToLowerCase(obj) — Convert object keys to lowercase recursively",
            "getOriginalJs(jsCode) — Get original JS from encoded/minified code",
            "vodDeal — Video data processing utility",
            "processImage — Image processing utility",
            "jsEncoder — JS encoding utility",
            "jsDecoder — JS decoding utility"
        ],

        "13. Template Engine & Misc Libraries": [
            "jinja — Jinja2-like template engine",
            "template — Template rendering engine",
            "jinja template syntax: {{ variable }}, {% for %}, {% if %}, etc."
        ],

        "14. Misc Constants": [
            "RULE_CK — Cookie storage key constant for current rule",
            "CATE_EXCLUDE — Category exclusion list constant",
            "TAB_EXCLUDE — Tab exclusion list constant",
            "OCR_RETRY — OCR retry count constant (default: 3)",
            "OCR_API — OCR API endpoint constant",
            "nodata — Empty data sentinel value",
            "SPECIAL_URL — Special URL marker constant"
        ],

        "15. Network/Cloud Drive Libraries": [
            "axios — Axios HTTP client library (full instance)",
            "axiosX — Custom axios instance with extended config",
            "Quark — Quark cloud drive API client",
            "Baidu — Baidu cloud drive API client",
            "Baidu2 — Baidu cloud drive API client (alternative)",
            "UC — UC cloud drive API client",
            "Ali — Aliyun cloud drive API client",
            "Cloud — Generic cloud drive API client",
            "Yun — Yun cloud drive API client",
            "Pan — Pan cloud drive API client",
            "Xun — Xunlei cloud drive API client",
            "createWebDAVClient — WebDAV client factory function",
            "createFTPClient — FTP client factory function"
        ],

        "16. Proxy/Stream Functions": [
            "js2Proxy(dynamic, siteType, site, url, headers) — Generate JS proxy URL for cross-origin requests",
            "JSProxyStream — Proxy stream constructor (head/write/done/error methods)",
            "JSFile — File operation constructor. Usage: new JSFile(path)",
            "getProxyUrl() — Get current proxy URL (from env)"
        ],

        "17. Misc Utility Functions": [
            "log(msg) / print(msg) — Console output (visible in server logs)",
            "randStr(len, withNum?) — Generate random string. withNum: include numbers (default true)",
            "toBeijingTime(timestamp?) — Convert timestamp to Beijing time string",
            "computeHash(data) — Compute hash of data",
            "deepCopy(obj) — Deep clone an object",
            "sleep(ms) — Async sleep/delay (Promise-based). Usage: await sleep(1000)",
            "sleepSync(ms) — Synchronous sleep (blocking)",
            "createBasicAuthHeaders(user, pass) — Generate HTTP Basic Auth headers",
            "get_size(url) — Get remote file size from URL headers",
            "getContentType(path) — Get MIME content type from file path",
            "getMimeType(path) — Get MIME type from file path",
            "getParsesDict() — Get available parser dictionary",
            "getFirstLetter(str) — Get first letter (pinyin) of Chinese string",
            "utils — Utility module object (from utils.js)",
            "misc — Misc utility module object (from misc.js)",
            "$(selector) — jQuery-like selector (Cheerio-based, setSandbox-injected)",
            "$js(code) — Execute JS code string",
            "runMain(mainFuncCode, arg) — Execute a main function code string with argument",
            "AIS — AI service utilities",
            "OcrApi — OCR API client. OcrApi.classification(imageBase64) for text recognition",
            "simplecc — Simplified/Traditional Chinese conversion library",
            "DataBase — Database access class",
            "database — Database instance (for SQL queries within sandbox)",
            "CryptoJSW — WebAssembly-accelerated CryptoJS",
            "hlsParser — HLS/m3u8 parser library",
            "RSA — RSA utility object (from drpyCustom)",
            "jsonToCookie(json) — Convert JSON object to cookie string",
            "cookieToJson(cookieStr) — Parse cookie string to JSON object",
            "ENV — Environment config object (from env.js)",
            "_ENV — Node.js process.env"
        ],

        "18. Node.js Built-in (injected to sandbox)": [
            "require(moduleName) — Load Node.js modules (restricted via rootRequire)",
            "Buffer — Node.js Buffer class",
            "console — Console object (log, error, warn, info)",
            "WebAssembly — WebAssembly API",
            "setTimeout / setInterval / clearTimeout / clearInterval — Timer functions",
            "TextEncoder / TextDecoder — Text encoding/decoding",
            "performance — High-resolution timer",
            "WebSocket — ws library WebSocket class",
            "WebSocketServer — ws library WebSocketServer class",
            "minizlib — minizlib compression library"
        ],

        "19. Rule Object Properties (rule.*)": [
            "rule.title — Source title",
            "rule.host — Source base URL",
            "rule.url — Category/page URL pattern (supports fyclass, fypage, fyfilter placeholders)",
            "rule.searchUrl — Search URL pattern (supports ** keyword placeholder, fypage)",
            "rule.headers — Default HTTP headers for all requests",
            "rule.class_name — Category names (&-separated)",
            "rule.class_url — Category IDs (&-separated)",
            "rule.class_parse — Category parse rule (auto-extract categories from HTML)",
            "rule.一级 — Category listing parse rule string or async function",
            "rule.二级 — Detail page parse rule string ('*' for default) or object or async function",
            "rule.搜索 — Search parse rule string ('*' for default) or async function",
            "rule.lazy — Lazy load/play URL resolver. async function returning {parse:0/1, url:'...'}",
            "rule.推荐 — Home recommendation parse rule (optional)",
            "rule.预处理 — Pre-processing async function (runs before everything)",
            "rule.play_parse — Whether to auto-parse play URLs (boolean)",
            "rule.searchable — Search capability: 0=disabled, 1=enabled, 2=quick search",
            "rule.quickSearch — Quick search mode",
            "rule.filterable — Whether filter support is enabled",
            "rule.encoding — Source page encoding (default: 'utf-8')",
            "rule.timeout — Request timeout in milliseconds",
            "rule.type — Source type: ''(video), '小说'(novel), '漫画'(comic)",
            "rule.timeout — Default timeout for requests"
        ],

        "20. Async Function Context (this.*)": [
            "When using async function for rules (一级/二级/搜索/lazy/推荐/预处理/class_parse/hostJs),",
            "the engine calls your function via .apply(thisProxy, args). The Proxy works like this:",
            "  • get: first checks injectVars (input, HOST, MY_URL, method, etc.), then falls back to rule object",
            "  • set: writes to BOTH injectVars AND rule (so this.xxx = val updates rule.xxx too)",
            "  • This means 'this' IS essentially the rule object — e.g. this.host === rule.host, this.title === rule.title",
            "  • You MUST destructure at function top: let { input, HOST, pdfa, pdfh, pd } = this;",
            "  • NEVER assume input/HOST are global — they are NOT available as bare identifiers!",
            "  • All other sandbox functions (request, log, req, etc.) ARE true globals and work directly",
            "this.input — Current input URL or HTML content (from injectVars)",
            "this.HOST — Current source host URL (from injectVars or fallback to rule.host)",
            "this.MY_URL — Alias for current input URL (from injectVars)",
            "this.host / this.title / this.headers / ... — All rule properties accessible directly via this",
            "this.pdfh / this.pd / this.pdfa — Parsing functions bound to context (from injectVars)",
            "this.method — Current method name being executed (e.g. '一级', '二级', 'lazy')"
        ]
    };
    return {
        content: [{
            type: "text",
            text: JSON.stringify(info, null, 2)
        }]
    }
};
