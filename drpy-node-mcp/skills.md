# drpy-node MCP Skills & Prompts

## Skill 1: Develop DS Source (Create/Debug)
**Description:** Create, debug, and validate `drpy` JS spiders. Handles new sources, fixes, and advanced logic (encryption/lazy).

**Prompt Template:**
```markdown
Task: [Create/Debug/Analyze] DS Source for [URL/File]
Steps:
1. **Analyze/Fetch**: Use `fetch_spider_url` to inspect HTML/Headers or `read_file` to load existing code (auto-decrypted).
2. **Develop/Refine**:
    - Use `get_spider_template` for new files.
    - Implement `rule` object (see KB below).
    - For dynamic content, use `async` parsing or `lazy` loading.
    - For novels, `lazy` returns `novel://` + JSON.
3. **Validate**:
    - Save via `write_file` (new file) or `edit_file` (modify existing, prefer `replace_text` operation) to `spider/js/[Name].js`.
    - Check syntax (`check_syntax`) and structure (`validate_spider`).
    - Test rules (`debug_spider_rule`) against real content.
```

## Skill 2: System Maintenance
**Description:** Monitor health, logs, DB, and config.

**Prompt Template:**
```markdown
Task: System Health & Config Check
Steps:
1. **Diagnose**: `read_logs` for errors, `get_routes_info` for APIs, `sql_query` for DB stats.
2. **Configure**: `manage_config` (get/set) to adjust settings (e.g., timeout).
3. **Apply**: `restart_service` if config changed.
```

---

## DS Source Auto-Generation Guide (claw-ds)

### Core Workflow (6-Step Incremental Process)
To avoid context overflow and fragile DOM parsing, you **must** follow this step-by-step workflow:

1. **Template Analysis**: Analyze the target website's DOM structure first.
   - **Warning (Template Inheritance Trap)**: If the site uses modern frameworks (React/Vue) or Tailwind CSS (class names like `bg-[#409EFF]`, `flex`, `grid`), or data comes from JSON APIs, **do NOT inherit any built-in template** (do not use `模板: 'xxx'`). Built-in templates come with tightly coupled DOM selectors that will conflict. Write a clean standalone source instead.
2. **Categories & List (一级)**: Prioritize `class_name`, `class_url` (or `class_parse`), then write `一级` rules and test selectors with `debug_spider_rule`.
   - **Warning (debug_spider_rule usage)**: When using `pdfa` mode to test list rules, **never pass a full drpy rule with semicolons `;`** (e.g., `.module-item;a&&title...`). `pdfa` only accepts pure CSS selectors (e.g., `.module-item`). Test the list selector first, then test inner attribute extraction with `pdfh` mode.
3. **Search Rules (搜索)**: Write and debug `搜索` rules. If the search page structure matches the list page, use `搜索: '*'` for simple reuse. If regular search is blocked by anti-crawl (e.g., CAPTCHA), try finding an open JSON suggestion API (e.g., `/ajax/suggest`) and use `async function` to parse JSON.
4. **Detail Page (二级)**: Write and debug `二级` rules. **Key technique**: If the detail page is extremely complex but contains complete JSON data (e.g., `var dyrs_vod_list = JSON.parse(...)` or `<script type="application/ld+json">`), **abandon fragile DOM parsing** and use `二级: async function() { ... }` to extract JSON and build the `VOD` object directly.
   - **Warning (async function `this` context)**: When rewriting rules as `async function() { ... }`, the engine binds context via `apply`. You **must** destructure at the top: `let { input, pdfa, pdfh, pd } = this;` — never use `input` directly as a global variable!
5. **Play Links (lazy)**: Write `lazy` parsing. Determine if you can extract direct links (`parse: 0`) or need webview sniffing (`parse: 1`). **Important**: If using `js:` string form, always include `return input;` or there will be no return value!
6. **Filter Config (filter)**: For category filters, **always use `extract_website_filter` tool** — never fabricate manually! If filters are spread across multiple category pages, use the `urls` array parameter. **Set `gzip: true`** to get a Base64-encoded compressed string (use pure base64 without `gzip:` prefix). Append filter keys to `filter_url`.

### Rule Template
drpy supports template inheritance. Common built-in templates: `mx` (MacCMS), `mxpro`, `mxone5`, `首图`.
(Only use when the site is a traditional CMS; otherwise write everything from scratch.)

**Example 1: Template Inheritance (traditional CMS only)**
```javascript
var rule = {
    title: 'Example',
    host: 'https://www.example.com',
    模板: '首图',
    class_parse: '.navbar-items li;a&&Text;a&&href;/(\\d+)',
    searchUrl: '/search.php#searchword=**;post',
    lazy: 'js: return input;'
}
```

**Example 2: Full Manual (for unique site structures)**
```javascript
var rule = {
    title: 'Site Name',
    host: 'https://www.example.com',
    url: '/vod/show/id/fyclass/page/fypage.html',
    searchUrl: '/vod/search/page/fypage/wd/**.html',
    searchable: 2,
    quickSearch: 0,
    headers: { 'User-Agent': 'MOBILE_UA' },
    class_name: 'Movies&TV&Variety&Anime',
    class_url: '1&2&3&4',
    play_parse: true,
    lazy: 'js: return input;',
    limit: 6,
    推荐: '.list-item;a&&title;img&&data-src;.remarks&&Text;a&&href',
    一级: '.list-item;a&&title;img&&data-src;.remarks&&Text;a&&href',
    二级: {
        title: 'h1&&Text;.desc&&Text',
        img: '.lazyload&&data-src',
        desc: '.info&&Text',
        content: '.content&&Text',
        tabs: '.nav-tabs a',
        lists: '.playlist li'
    },
    搜索: '*'
}
```

### Writing Requirements
1. **Analysis & Template Selection**:
   - Call `analyze_website_structure` to inspect DOM.
   - Contains `.stui-vodlist` or `.myui-vodlist` -> try `模板: '首图'`.
   - Contains `.module-item` -> try `模板: 'mxpro'`.
   - Modern sites (Tailwind/React/JSON data) -> **do NOT inherit templates**.
2. **Selectors**: Use cheerio syntax (`.class`, `#id`, `tag`).
3. **Attribute Extraction**:
   - `&&Text` extracts text
   - `&&href` extracts links
   - `&&src` or `&&data-src` extracts images
4. **Hierarchy**: List items separated by `;` (e.g., `list_selector;title;image;desc;link`).
5. **Category Scraping (`class_parse`)**:
   - When sensitive categories exist, **never hardcode** `class_name`/`class_url` — use `class_parse` dynamically.
   - Syntax: `node_selector;name_selector;link_selector;regex_to_extract_id`.
   - Example: `class_parse: '.top_nav li;a&&Text;a&&href;.*/list/(.*?).html'`
6. **Filter Config**:
   - Enable with `filterable: 1`, add `?xxx=fyfilter` in `url`.
   - Use `filter_url` for joining rules, e.g., `{{fl.class}}-{{fl.area}}-{{fl.year}}`.
   - If all categories share identical filters, use `'*'` as key:
     ```javascript
     filter: {
         '*': [
             { key: 'area', name: 'Area', value: [{n: 'All', v: ''}, {n: 'CN', v: 'CN'}] },
             { key: 'year', name: 'Year', value: [{n: 'All', v: ''}, {n: '2024', v: '2024'}] }
         ]
     }
     ```
7. **Lazy Parsing Rules (Critical)**:
   - `parse: 0`: returned `url` is a **direct video link** (.m3u8, .mp4), ready to play.
   - `parse: 1`: returned `url` is still a **webpage/non-direct link**, needs webview sniffing.
   - `jx: 0`: **no parsing needed** (for regular sites or direct links).
   - `jx: 1`: **parsing needed** (only for premium sites like Youku, iQiyi, Tencent Video).
   - **Example (`js:` string form — input is GLOBAL)**:
     ```javascript
     lazy: `js:
         let html = await request(input);
         let src = pdfh(html, "iframe&&src");
         if (src) {
             if (src.includes('.m3u8') || src.includes('.mp4')) {
                 input = { parse: 0, url: src, jx: 0 };
             } else {
                 input = { parse: 1, url: src, jx: 0 };
             }
         } else {
             input = { parse: 1, url: input, jx: 0 };
         }
         return input;
     `
     ```
   - **Example (`async function` form — input is on `this`, MUST destructure)**:
     ```javascript
     lazy: async function() {
         let { input } = this;
         let html = await request(input);
         let src = pdfh(html, "iframe&&src");
         if (src && (src.includes('.m3u8') || src.includes('.mp4'))) {
             return { parse: 0, url: src, jx: 0 };
         }
         return { parse: 1, url: src || input, jx: 0 };
     }
     ```

### 6. Spider Source Testing
**Test single interface (`test_spider_interface`)**:
```javascript
// Test home (categories + recommendations)
test_spider_interface({ source_name: '360影视[官]', interface: 'home' })
// Test category (一级列表)
test_spider_interface({ source_name: '360影视[官]', interface: 'category', class_id: '2' })
// Test detail (二级详情)
test_spider_interface({ source_name: '360影视[官]', interface: 'detail', ids: '12345' })
// Test search
test_spider_interface({ source_name: '360影视[官]', interface: 'search', keyword: '斗罗大陆' })
// Test play
test_spider_interface({ source_name: '360影视[官]', interface: 'play', play_url: '...', flag: '...' })
```

**Automated full-flow evaluation (`evaluate_spider_source`)**:
```javascript
evaluate_spider_source({ source_name: '360影视[官]' })
// Returns: { score: 0-100, valid: true/false, interfaces: {...}, evaluation: { details: [...] } }
// Scoring: home(20) + category(20) + detail(25) + play(25) + search(10)
// Validity: category + detail + play all working = source valid
```

---

## Knowledge Base (KB)

### 1. Source Structure (`rule` Object)
```javascript
var rule = {
    title: 'Site', host: 'https://site.com', url: '/cat/fyclass/p/fypage',
    searchUrl: '/s?k=**&p=fypage', searchable: 2, quickSearch: 0,
    headers: { 'User-Agent': 'MOBILE_UA' },
    class_name: 'Mov&TV', class_url: 'mov&tv', // or async class_parse
    play_parse: true,
    lazy: async function() { let { input } = this; return { parse: 1, url: input } },
    一级: '.list li;a&&title;img&&src;.desc&&Text;a&&href',
    二级: '*', // Detail: '*' or { title: '...', ... }
    搜索: '*', // Search: '*' or async function
}
```

### 2. Selectors (Cheerio-based)
Format: `selector;attr` or `selector;attr1;attr2`
| Func | Returns | Description |
| :--- | :--- | :--- |
| `pdfa` | Array | Parse List. |
| `pdfh` | String | Parse Node. |
| `pd` | String | Parse URL (auto-resolve). |

**Special Attrs**: `Text`, `Html`, `href`, `src`, `style`, `data-*`.
**Syntax**: `&&` (nested), `||` (backup), `:eq(n)` (index), `*` (all).

### 3. Advanced Patterns
**⚠️ CRITICAL: Two rule forms have DIFFERENT variable access:**
- `js:` string: `input`, `HOST`, `MY_URL` are GLOBALS — use directly
- `async function`: `input`, `HOST`, `MY_URL` are on `this` ONLY — MUST destructure first

**Async Parsing (`一级`/`二级`/`搜索`)**:
```javascript
一级: async function() {
    let { input, pdfa, pdfh, pd } = this;
    return pdfa(input, '.list li').map(it => ({
        title: pdfh(it, 'a&&title'), url: pd(it, 'a&&href')
    }));
}
```

**Batch Requests (`batchFetch`)**:
```javascript
let res = await batchFetch([{url:'...', options:{}}, ...]);
```

**Pre-processing (`预处理`)**:
```javascript
预处理: async function() { rule.classes = (await request('...')).classes; }
```

**Novel Content**:
```javascript
lazy: async function() { return { parse: 0, url: 'novel://' + JSON.stringify({title:'', content:''}) }; }
```

### 4. Global Helpers (Pre-injected in Sandbox)

> ⚠️ **All functions/variables below are pre-injected into the VM sandbox. Use them directly — NEVER redefine them!**
> For the complete 20-category 100+ entry reference, call the `get_drpy_libs_info` tool.

#### HTTP Requests
| Function | Description |
| :--- | :--- |
| `request(url, opt, ocr_flag)` | Async HTTP request (auto-injects UA/Referer/rule.headers) |
| `post(url, obj)` | Async POST request |
| `fetch(url, opt)` | Alias for `request` |
| `reqCookie(url, obj, all_cookie)` | Request and extract cookies, returns `{cookie, html}` |
| `getHtml(url)` | Request HTML (with cookie injection + BaoTa bypass) |
| `getCode(url, obj)` | Request with BaoTa firewall bypass |
| `checkHtml(html, url, obj)` | Detect and bypass BaoTa firewall |
| `batchFetch(tasks)` | Batch concurrent requests, pass `[{url, options}, ...]` |

#### HTML/JSON Parsing
| Function | Description |
| :--- | :--- |
| `pdfa(html, rule)` | Parse list, returns array |
| `pdfh(html, rule)` | Parse single node, returns string |
| `pd(html, rule)` | Parse URL (auto-resolves relative paths) |
| `jsp(pdfh)` | jsoup-style parsing wrapper |

#### Encoding/Crypto
| Function | Description |
| :--- | :--- |
| `base64Encode(str)` / `base64Decode(str)` | Base64 encode/decode |
| `md5(str)` | MD5 hash |
| `sha1(str)` / `sha256(str)` / `sha512(str)` | SHA family hashing |
| `CryptoJSW` | Full CryptoJS library (AES/DES/MD5/HMAC/PBKDF2 etc.) |
| `aesX` / `desX` / `rsaX` | AES/DES/RSA encrypt/decrypt wrappers |
| `hexToString(hex)` / `stringToHex(str)` | Hex conversion |
| `encodeStr(str, encode)` / `decodeStr(str, encode)` | Charset encoding conversion (gbk/utf-8 etc.) |

#### Compression/Decoding
| Function | Description |
| :--- | :--- |
| `gzip(data)` / `ungzip(data)` | Gzip compress/decompress (Buffer input) |
| `enBytes2Str(buf)` / `str2EnBytes(str)` | Bytes ↔ string conversion |
| `gdb64Decode(str)` / `gdb64Encode(str)` | Gzip + Base64 encode/decode |
| `compressJs(str)` / `decompressJs(str)` | JS code compress/decompress |
| `decodeBase64Gzip(str)` | Base64 decode + Gzip decompress in one step |

#### Storage/State
| Function | Description |
| :--- | :--- |
| `setItem(k, v)` | Persistent storage (isolated per source) |
| `getItem(k, v)` | Read storage (v is default value) |
| `clearItem(k)` | Delete storage item |
| `log(msg)` | Output log (view via `read_logs`) |

#### String/Text Processing
| Function | Description |
| :--- | :--- |
| `urljoin(base, path)` | URL join (auto-resolves relative paths) |
| `matchesAll(str, regex)` | Regex global match, returns all results array |
| `cut(str, start, end)` | Extract substring between two markers |
| `req(url, opt)` | Low-level HTTP request lib (supports Buffer/Binary) |
| `randomUa.generateUa()` | Generate random browser User-Agent |

#### Common Constants
| Constant | Value/Description |
| :--- | :--- |
| `MOBILE_UA` | Mobile User-Agent string |
| `PC_UA` | PC User-Agent string |
| `DICT` | `abcdefghijklmnopqrstuvwxyz0123456789` |
| `NOVEL_DIR` | Novel cache directory |
| `simplecc` | Simplified-Traditional Chinese converter (`.t2s()` / `.s2t()`) |

#### Node.js Built-ins (Partially Available)
| Object | Description |
| :--- | :--- |
| `Buffer` | Node.js Buffer class |
| `process` | `process.env` / `process.cwd()` |
| `require` | CommonJS module loader (restricted) |
| `console` | `console.log` etc. |
| `JSON` / `Math` / `Date` | JS built-in objects |
| `Array` / `String` / `RegExp` / `Object` | JS built-in types (with ES6 extensions) |

### 5. Content Type Specifics

- **Novels (`类型: '小说'`)**:
    - `lazy` should return `novel://` followed by a JSON string of `{ title, content }`.
    ```javascript
    lazy: async function() {
        let content = '...'; // Decrypted text
        let ret = JSON.stringify({ title: 'Chapter 1', content: content });
        return { parse: 0, url: 'novel://' + ret };
    }
    ```

- **Comics/Images (`类型: '漫画'`)**:
    - `lazy` should return `pics://` followed by image URLs joined by `&&`.
    ```javascript
    lazy: async function() {
        let pics = ['http://img1.jpg', 'http://img2.jpg'];
        return { parse: 0, url: 'pics://' + pics.join('&&') };
    }
    ```

---

## File Tool Usage Restrictions (IMPORTANT!)

The following 6 file tools (`list_directory`, `read_file`, `write_file`, `delete_file`, `edit_file`, `find_in_file`) are **strictly limited to drpy-node project files only**:

1. **Path restriction**: All path parameters are relative to the drpy-node project root directory. Files outside the project cannot be accessed.
2. **Prefer MCP tools (IMPORTANT)**: When reading/writing drpy-node project **spider sources, rules, JS code files** (e.g., `spider/js/*.js`, `spider/catvod/*.js`, `config/*.json`), you **MUST prefer** the MCP-provided `read_file`, `write_file`, `edit_file` tools over the IDE's built-in Read/Write/Edit tools. MCP tools provide DS source auto-decryption, JS syntax validation, and path safety checks that IDE tools cannot offer.
3. **File type restriction**: `write_file`, `edit_file`, `delete_file` **MUST NOT be used on `.md`, `.txt`, `.rst`, `.doc`, or other document files**. The code will reject these operations with an error.
4. **Intended use**: These tools are only for operating on drpy-node project code files, such as spider sources (`spider/js/*.js`), configs (`config/*.json`), etc.
5. **Prohibited use**:
   - ❌ Creating or editing README.md, CHANGELOG.md, or other documentation files
   - ❌ Creating or editing notes, description files, or other .txt files
   - ❌ Operating on any files outside the drpy-node project
6. **Alternative**: For creating/editing document files (.md, .txt, etc.), use the IDE's built-in Write/Edit tools instead of these MCP file tools.

---

## Tool Reference
| Tool | Usage |
| :--- | :--- |
| `list_directory` | [drpy-node project only] List project files and directories. |
| `read_file` | [drpy-node project only] Read file content & **Auto-Decrypt** DS sources. |
| `write_file` | [drpy-node project code files only] Write/create source files. **NO .md/.txt or other document files!** |
| `delete_file` | [drpy-node project only] Delete files or directories. |
| `edit_file` | [drpy-node project code files only] Modify existing files. Recommended: `replace_text` mode — search and replace by text content, no line numbers needed. Also supports `replace_lines`/`delete_lines`/`insert_lines` line-based operations. **NO .md/.txt or other document files!** |
| `find_in_file` | [drpy-node project only] Search text or regex in a file, returns matching line numbers with context. Use with `edit_file` line operations for precise line-level editing. |
| `list_sources` | List all spider source files (spider/js & spider/catvod). |
| `get_routes_info` | Show registered routes and controllers. |
| `get_drpy_api_list` | Get full drpy-node API list with params and examples. |
| `analyze_website_structure` | Fetch URL and return simplified DOM structure. |
| `extract_website_filter` | Auto-extract filter config from category pages. |
| `get_claw_ds_skill` | Get DS source auto-generation prompt/template. Supports `lang` param (`en`/`zh`). |
| `guess_spider_template` | Detect if URL matches a built-in template (mx, mxpro, 首图, etc.). |
| `extract_iframe_src` | Extract iframe src from play pages. |
| `fetch_spider_url` | Test connectivity/headers/response content. |
| `debug_spider_rule` | Test CSS/Regex selectors with `pdfa`/`pdfh`/`pd` modes. |
| `get_spider_template` | Get standard spider code template. |
| `get_drpy_libs_info` | List all pre-injected global functions/variables in the VM sandbox (20 categories, 100+ entries — call before writing sources to avoid redefining existing functions). |
| `read_logs` | Read recent application logs. |
| `sql_query` | Execute read-only SQL queries on the database. |
| `manage_config` | Read/update config (config/env.json). |
| `validate_spider` | Check `rule` structure and syntax. |
| `check_syntax` | Validate JS file syntax. |
| `restart_service` | Restart drpy-node service (pm2). |
| `test_spider_interface` | Test a single interface (home/category/detail/search/play) of a spider source. |
| `evaluate_spider_source` | Automated full-flow evaluation: tests home→category→detail→search→play and scores the source validity. |
| `house_verify` | 【Repository】Verify repository connection and HOUSE_TOKEN validity. Call before using other house tools. |
| `house_file` | 【Repository】DS source repository file management. Supports: list, upload (auto-detect same-name replacement), replace, delete, info, toggle_visibility, update_tags. Auto-tags by source type (ds/catvod/php/hipy). Requires HOUSE_TOKEN in config. |
