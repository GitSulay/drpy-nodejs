# drpy-node MCP 技能与提示词

## 技能 1: 开发 DS 源（创建/调试）
**描述：** 创建、调试和验证 `drpy` JS 爬虫源。支持新建源、修复和高级逻辑（加密/lazy）。

**提示词模板：**
```markdown
任务: [创建/调试/分析] DS 源，目标 [URL/文件]
步骤:
1. **分析/抓取**: 使用 `fetch_spider_url` 检查 HTML/Headers，或使用 `read_file` 加载已有代码（自动解密）。
2. **开发/完善**:
    - 使用 `get_spider_template` 获取新文件模板。
    - 实现 `rule` 对象（参见下方知识库）。
    - 动态内容使用 `async` 解析或 `lazy` 加载。
    - 小说类型，`lazy` 返回 `novel://` + JSON。
3. **验证**:
    - 通过 `write_file`（新建文件）或 `edit_file`（修改已有文件）保存到 `spider/js/[Name].js`。
    - 检查语法 (`check_syntax`) 和结构 (`validate_spider`)。
    - 使用真实内容测试规则 (`debug_spider_rule`)。
```

## 技能 2: 系统维护
**描述：** 监控健康状况、日志、数据库和配置。

**提示词模板：**
```markdown
任务: 系统健康与配置检查
步骤:
1. **诊断**: `read_logs` 查看错误，`get_routes_info` 查看 API，`sql_query` 查看数据库统计。
2. **配置**: `manage_config`（读取/设置）调整设置（如超时时间）。
3. **应用**: 修改配置后调用 `restart_service`。
```

---

## DS 源自动生成指南 (claw-ds)

### 核心工作流（必须严格遵循的 6 步拟人化流程）
为了避免 AI 一次性输出几百行代码导致上下文爆炸、DOM 解析脆弱和频频报错，你**必须**按照以下"分步开发、步步验证"的流程编写 drpy 源：

1. **模板分析**: 首先分析目标网站的整体 DOM 结构。
   - **避坑指南（模板继承陷阱）**：如果网站使用了现代前端框架（如 React/Vue）或 Tailwind CSS（例如类名包含 `bg-[#409EFF]`, `flex`, `grid` 等），或者其数据主要由接口 JSON 下发，**绝对不要继承任何内置模板**（不要写 `模板: 'xxx'`）。因为内置模板自带了强耦合的 DOM 选择器（如 `class_parse`、`推荐` 等），强行继承会导致无法抓取分类、推荐为空等各种冲突。此时应从头编写独立的纯净源。
2. **分类与列表 (一级)**: 优先分析和编写 `class_name`、`class_url`（或 `class_parse`），接着编写 `一级` 规则，并利用 `debug_spider_rule` 测试选择器。
   - **避坑指南（debug_spider_rule 工具使用）**：当使用 `pdfa` 模式测试列表规则时，**绝不能传入包含分号 `;` 的完整 drpy 规则**（如 `.module-item;a&&title...`）。`pdfa` 只能接受纯净的 CSS 选择器（如 `.module-item`），否则 cheerio 会报 `Unmatched selector` 解析错误。正确的做法是先用 `pdfa` 模式测试列表选择器，然后再用 `pdfh` 模式测试提取内部的属性（如 `a&&title`）。
3. **搜索规则 (搜索)**: 编写并调试 `搜索` 规则。如果搜索页和列表页结构一致，请直接使用 `搜索: '*'` 进行极简复用。如果常规搜索页被反爬机制（如验证码）拦截，尝试抓包寻找是否有开放的 JSON 联想接口（如 `/ajax/suggest`），并使用 `async function` 解析 JSON 绕过。
4. **详情页 (二级)**: 编写并调试 `二级` 规则。**关键技巧**：如果详情页结构极其复杂，但源码中包含了完整的 JSON 数据（如 `var dyrs_vod_list = JSON.parse(...)` 或 `<script type="application/ld+json">`），应当**放弃脆弱的 DOM 解析**，直接使用 `二级: async function() { ... }` 编写原生的 JS 脚本提取 JSON 构建 `VOD` 对象返回。
   - **避坑指南（async function 的 this 上下文）**：当你将 `一级`、`二级`、`搜索` 等规则重构为 `async function() { ... }` 时，解析引擎是通过 `apply` 绑定上下文的。因此**绝不能直接使用 `input` 等全局变量**，必须在函数首行解构获取：`let { input, pdfa, pdfh, pd } = this;`，否则会报错提示变量未定义并导致返回空数据！
5. **播放链接 (lazy)**: 编写 `lazy` 解析。判断是否可以直接提取直链（`parse: 0`）还是需要 webview 嗅探（`parse: 1`）。**切记：如果使用 `js:` 字符串形式，务必包含 `return input;`，否则将导致无返回值！**
6. **筛选配置 (filter)**: 最后，针对分类的筛选条件，**必须使用 `extract_website_filter` 工具**，绝不可主观捏造！如果网站筛选条件分散在多个分类页，使用 `urls` 数组参数进行聚合提取。**务必设置 `gzip: true`** 获取纯 Base64 编码的压缩字符串（注意：不要在生成的 filter 字符串前添加 `gzip:` 前缀，直接使用纯 base64 即可，工具会自动过滤分页干扰项）。并将筛选键名拼接到 `filter_url` 中。

### 规则模板
drpy 支持强大的模板继承机制，常用的内置模板有：`mx`（苹果CMS）、`mxpro`、`mxone5`、`首图`。
（注意：仅当网站确实是传统 CMS 结构时才使用，否则请全量手写）

**示例 1：使用模板继承（仅限传统 CMS）**
```javascript
var rule = {
    title: '某某影视',
    host: 'https://www.example.com',
    模板: '首图', // 或 '自动', 'mxpro', 'mxone5'
    class_parse: '.navbar-items li;a&&Text;a&&href;/(\\d+)',
    searchUrl: '/search.php#searchword=**;post',
    lazy: 'js: return input;'
}
```

**示例 2：全量手写（当网站结构非常特殊时）**
```javascript
var rule = {
    title: '网站名称',
    host: 'https://www.example.com',
    url: '/vod/show/id/fyclass/page/fypage.html',
    searchUrl: '/vod/search/page/fypage/wd/**.html',
    searchable: 2,
    quickSearch: 0,
    headers: { 'User-Agent': 'MOBILE_UA' },
    class_name: '电影&电视剧&综艺&动漫',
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

### 编写要求
1. **分析与模板选择**:
   - 调用 `analyze_website_structure` 查看 DOM。
   - 包含 `.stui-vodlist` 或 `.myui-vodlist` -> 尝试 `模板: '首图'`。
   - 包含 `.module-item` -> 尝试 `模板: 'mxpro'`。
   - 现代网站（Tailwind/React/JSON 数据） -> **不要继承模板**。
2. **选择器**: 使用 cheerio 语法，如 `.class`、`#id`、`tag`。
3. **属性提取**:
   - `&&Text` 提取文本
   - `&&href` 提取链接
   - `&&src` 或 `&&data-src` 提取图片
4. **层级结构**: 列表项使用 `;` 分隔（如 `列表元素选择器;标题;图片;描述;链接`）。
5. **分类抓取 (`class_parse`)**:
   - 当网站存在"伦理"、"福利"等敏感分类时，**严禁使用**硬编码的 `class_name` 和 `class_url`！
   - 必须使用 `class_parse` 动态抓取分类。
   - 语法格式：`节点选择器;分类名选择器;链接选择器;链接正则提取分类ID`。
   - 示例：`class_parse: '.top_nav li;a&&Text;a&&href;.*/list/(.*?).html'`
6. **筛选配置**:
   - 如果网站有筛选，可以开启 `filterable: 1`，并在 `url` 中加上 `?xxx=fyfilter` 参数。
   - 使用 `filter_url` 指定拼接规则，如 `{{fl.class}}-{{fl.area}}-{{fl.year}}`。
   - 配置 `filter` 对象。如果所有分类的筛选条件完全一致，**必须使用 `'*'` 作为 key 来简化代码**，例如：
     ```javascript
     filter: {
         '*': [
             { key: 'area', name: '地区', value: [{n: '全部', v: ''}, {n: '大陆', v: '大陆'}] },
             { key: 'year', name: '年份', value: [{n: '全部', v: ''}, {n: '2024', v: '2024'}] }
         ]
     }
     ```
7. **Lazy 解析规则（极其关键）**:
   - `parse: 0`：表示返回的 `url` 是**真实的视频直链**（如 .m3u8、.mp4 等），可以直接播放。
   - `parse: 1`：表示返回的 `url` 仍然是一个**网页/非直链**，需要客户端继续 Webview 嗅探。
   - `jx: 0`：表示**不需要解析**（通常用于普通网站或直链）。
   - `jx: 1`：表示**需要解析**（专门针对优酷、爱奇艺、腾讯等正版视频网站才开启）。
   - **示例（`js:` 字符串形式 — input 是全局变量）**:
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
   - **示例（`async function` 形式 — input 在 this 上，必须解构）**:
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

### 6. 爬虫源测试
**单接口测试（`test_spider_interface`）**：
```javascript
// 测试首页（分类 + 推荐）
test_spider_interface({ source_name: '360影视[官]', interface: 'home' })
// 测试一级（分类列表）
test_spider_interface({ source_name: '360影视[官]', interface: 'category', class_id: '2' })
// 测试二级（详情）
test_spider_interface({ source_name: '360影视[官]', interface: 'detail', ids: '12345' })
// 测试搜索
test_spider_interface({ source_name: '360影视[官]', interface: 'search', keyword: '斗罗大陆' })
// 测试播放
test_spider_interface({ source_name: '360影视[官]', interface: 'play', play_url: '...', flag: '...' })
```

**自动化全流程评估（`evaluate_spider_source`）**：
```javascript
evaluate_spider_source({ source_name: '360影视[官]' })
// 返回: { score: 0-100, valid: true/false, interfaces: {...}, evaluation: { details: [...] } }
// 评分: 首页(20) + 一级(20) + 二级(25) + 播放(25) + 搜索(10)
// 有效性: 一级 + 二级 + 播放 全部通过 = 源有效
```

---

## 知识库 (KB)

### 1. 源结构（`rule` 对象）
```javascript
var rule = {
    title: '站点', host: 'https://site.com', url: '/cat/fyclass/p/fypage',
    searchUrl: '/s?k=**&p=fypage', searchable: 2, quickSearch: 0,
    headers: { 'User-Agent': 'MOBILE_UA' },
    class_name: '电影&电视剧', class_url: 'mov&tv', // 或使用 async class_parse
    play_parse: true,
    lazy: async function() { let { input } = this; return { parse: 1, url: input } },
    一级: '.list li;a&&title;img&&src;.desc&&Text;a&&href',
    二级: '*', // 详情: '*' 或 { title: '...', ... }
    搜索: '*', // 搜索: '*' 或 async function
}
```

### 2. 选择器（基于 Cheerio）
格式：`selector;attr` 或 `selector;attr1;attr2`
| 函数 | 返回值 | 描述 |
| :--- | :--- | :--- |
| `pdfa` | 数组 | 解析列表。 |
| `pdfh` | 字符串 | 解析节点。 |
| `pd` | 字符串 | 解析 URL（自动补全）。 |

**特殊属性**：`Text`、`Html`、`href`、`src`、`style`、`data-*`。
**语法**：`&&`（嵌套）、`||`（备选）、`:eq(n)`（索引）、`*`（全部）。

### 3. 高级模式
**⚠️ 关键：两种规则形式的变量访问方式完全不同：**
- `js:` 字符串形式：`input`、`HOST`、`MY_URL` 是全局变量，可以直接使用
- `async function` 形式：`input`、`HOST`、`MY_URL` 只在 `this` 上，必须先解构：`let { input, HOST } = this;`

**异步解析（`一级`/`二级`/`搜索`）**：
```javascript
一级: async function() {
    let { input, pdfa, pdfh, pd } = this;
    return pdfa(input, '.list li').map(it => ({
        title: pdfh(it, 'a&&title'), url: pd(it, 'a&&href')
    }));
}
```

**批量请求（`batchFetch`）**：
```javascript
let res = await batchFetch([{url:'...', options:{}}, ...]);
```

**预处理（`预处理`）**：
```javascript
预处理: async function() { rule.classes = (await request('...')).classes; }
```

**小说内容**：
```javascript
lazy: async function() { return { parse: 0, url: 'novel://' + JSON.stringify({title:'', content:''}) }; }
```

### 4. 全局辅助函数（沙箱预注入）

> ⚠️ **所有以下函数/变量已预注入 VM 沙箱，直接使用即可，绝不要重复定义！**
> 完整 20 分类 100+ 条目详见 `get_drpy_libs_info` 工具返回值。

#### HTTP 请求
| 函数 | 描述 |
| :--- | :--- |
| `request(url, opt, ocr_flag)` | 异步 HTTP 请求（自动注入 UA/Referer/rule.headers） |
| `post(url, obj)` | 异步 POST 请求 |
| `fetch(url, opt)` | `request` 的别名 |
| `reqCookie(url, obj, all_cookie)` | 请求并提取 Cookie，返回 `{cookie, html}` |
| `getHtml(url)` | 请求 HTML（含 Cookie 注入 + 宝塔验证绕过） |
| `getCode(url, obj)` | 请求 + 宝塔验证绕过 |
| `checkHtml(html, url, obj)` | 检测并绕过宝塔防火墙 |
| `batchFetch(tasks)` | 批量并发请求，传入 `[{url, options}, ...]` |

#### HTML/JSON 解析
| 函数 | 描述 |
| :--- | :--- |
| `pdfa(html, rule)` | 解析列表，返回数组 |
| `pdfh(html, rule)` | 解析单个节点，返回字符串 |
| `pd(html, rule)` | 解析 URL（自动补全相对路径） |
| `jsp(pdfh)` | jsoup 风格解析包装器 |

#### 编码/加密
| 函数 | 描述 |
| :--- | :--- |
| `base64Encode(str)` / `base64Decode(str)` | Base64 编码/解码 |
| `md5(str)` | MD5 哈希 |
| `sha1(str)` / `sha256(str)` / `sha512(str)` | SHA 系列哈希 |
| `CryptoJSW` | CryptoJS 完整库（AES/DES/MD5/HMAC/PBKDF2 等） |
| `aesX` / `desX` / `rsaX` | AES/DES/RSA 加解密封装 |
| `hexToString(hex)` / `stringToHex(str)` | 十六进制转换 |
| `encodeStr(str, encode)` / `decodeStr(str, encode)` | 字符编码转换（gbk/utf-8 等） |

#### 压缩/解码
| 函数 | 描述 |
| :--- | :--- |
| `gzip(data)` / `ungzip(data)` | Gzip 压缩/解压（Buffer 输入） |
| `enBytes2Str(buf)` / `str2EnBytes(str)` | 字节与字符串互转 |
| `gdb64Decode(str)` / `gdb64Encode(str)` | Gzip + Base64 编解码 |
| `compressJs(str)` / `decompressJs(str)` | JS 代码压缩/解压 |
| `decodeBase64Gzip(str)` | Base64 解码 + Gzip 解压一体化 |

#### 存储/状态
| 函数 | 描述 |
| :--- | :--- |
| `setItem(k, v)` | 持久化存储（按源隔离） |
| `getItem(k, v)` | 读取持久化存储（v 为默认值） |
| `clearItem(k)` | 删除存储项 |
| `log(msg)` | 输出日志（通过 `read_logs` 查看） |

#### 字符串/文本处理
| 函数 | 描述 |
| :--- | :--- |
| `urljoin(base, path)` | URL 拼接（自动处理相对路径） |
| `matchesAll(str, regex)` | 正则全局匹配，返回所有结果数组 |
| `cut(str, start, end)` | 截取字符串中两个标记之间的内容 |
| `req(url, opt)` | 底层 HTTP 请求库（支持 Buffer/Binary） |
| `randomUa.generateUa()` | 随机生成浏览器 User-Agent |

#### 常用常量
| 常量 | 值/描述 |
| :--- | :--- |
| `MOBILE_UA` | 移动端 User-Agent |
| `PC_UA` | PC 端 User-Agent |
| `DICT` | `abcdefghijklmnopqrstuvwxyz0123456789` |
| `NOVEL_DIR` | 小说缓存目录 |
| `simplecc` | 简繁转换库（`.t2s()` / `.s2t()`） |

#### Node.js 内置（部分可用）
| 对象 | 描述 |
| :--- | :--- |
| `Buffer` | Node.js Buffer 类 |
| `process` | `process.env` / `process.cwd()` |
| `require` | CommonJS 模块加载（受限） |
| `console` | `console.log` 等 |
| `JSON` / `Math` / `Date` | JS 内置对象 |
| `Array` / `String` / `RegExp` / `Object` | JS 内置类型（含 ES6 扩展） |

### 5. 内容类型说明

- **小说（`类型: '小说'`）**：
    - `lazy` 应返回 `novel://` 后跟 `{ title, content }` 的 JSON 字符串。
    ```javascript
    lazy: async function() {
        let content = '...'; // 解密后的文本
        let ret = JSON.stringify({ title: '第一章', content: content });
        return { parse: 0, url: 'novel://' + ret };
    }
    ```

- **漫画/图片（`类型: '漫画'`）**：
    - `lazy` 应返回 `pics://` 后跟用 `&&` 连接的图片 URL。
    ```javascript
    lazy: async function() {
        let pics = ['http://img1.jpg', 'http://img2.jpg'];
        return { parse: 0, url: 'pics://' + pics.join('&&') };
    }
    ```

---

## 文件读写工具使用限制（重要！）

以下 6 个文件工具（`list_directory`、`read_file`、`write_file`、`delete_file`、`edit_file`、`find_in_file`）**仅限操作 drpy-node 项目内的文件**，具有严格的范围限制：

1. **路径限制**：所有路径参数都是相对于 drpy-node 项目根目录的相对路径，无法访问项目外的文件。
2. **优先使用（重要）**：当需要读写 drpy-node 项目中的**爬虫源、规则、JS 代码文件**（如 `spider/js/*.js`、`spider/catvod/*.js`、`config/*.json` 等）时，**必须优先使用** MCP 提供的 `read_file`、`write_file`、`edit_file` 等工具，而**不要使用** IDE 内置的 Read/Write/Edit 工具。因为 MCP 工具具备 DS 源自动解密、JS 语法校验、路径安全校验等内置能力，IDE 工具无法提供这些功能。
3. **文件类型限制**：`write_file`、`edit_file`、`delete_file` **禁止操作 `.md`、`.txt`、`.rst`、`.doc` 等文档文件**。代码层面会直接拦截并报错。
4. **正确用途**：这些工具仅用于操作 drpy-node 项目的代码文件，如爬虫源（`spider/js/*.js`）、配置（`config/*.json`）等。
5. **禁止用途**：
   - ❌ 创建或编辑 README.md、CHANGELOG.md 等文档文件
   - ❌ 创建或编辑笔记、说明文件等 .txt 文件
   - ❌ 操作 drpy-node 项目以外的任何文件
6. **替代方案**：如需创建/编辑文档文件（.md/.txt 等），请使用 IDE 内置的 Write/Edit 工具，不要使用本 MCP 的文件工具。

---

## 工具参考
| 工具 | 用途 |
| :--- | :--- |
| `list_directory` | 【仅限 drpy-node 项目】列出项目文件和目录。 |
| `read_file` | 【仅限 drpy-node 项目】读取文件内容 & **自动解密** DS 源。 |
| `write_file` | 【仅限 drpy-node 项目代码文件】写入/创建源文件。**禁止 .md/.txt 等文档文件！** |
| `delete_file` | 【仅限 drpy-node 项目】删除文件或目录。 |
| `edit_file` | 【仅限 drpy-node 项目代码文件】修改已有文件。推荐 `replace_text` 模式：按文本搜索并替换，无需行号。也支持 `replace_lines`/`delete_lines`/`insert_lines` 行号操作。**禁止 .md/.txt 等文档文件！** |
| `find_in_file` | 【仅限 drpy-node 项目】在文件中搜索文本或正则，返回匹配行号和上下文。配合 `edit_file` 的行号操作实现精确行级编辑。 |
| `list_sources` | 列出所有爬虫源文件（spider/js 和 spider/catvod）。 |
| `get_routes_info` | 获取已注册的路由和控制器信息。 |
| `get_drpy_api_list` | 获取完整的 drpy-node API 列表（含参数和示例）。 |
| `analyze_website_structure` | 抓取 URL 并返回精简 DOM 结构。 |
| `extract_website_filter` | 自动提取分类页筛选配置。 |
| `get_claw_ds_skill` | 获取 DS 源自动生成提示词/模板。支持 `lang` 参数（`en`/`zh`）。 |
| `guess_spider_template` | 检测 URL 是否匹配内置模板（mx, mxpro, 首图等）。 |
| `extract_iframe_src` | 提取播放页 iframe src 地址。 |
| `fetch_spider_url` | 测试连通性/请求头/响应内容。 |
| `debug_spider_rule` | 测试 CSS/正则选择器（`pdfa`/`pdfh`/`pd` 模式）。 |
| `get_spider_template` | 获取标准爬虫代码模板。 |
| `get_drpy_libs_info` | 列出 VM 沙箱中所有预注入的全局函数/变量（20 分类 100+ 条目，写源前务必调用以避免重复定义已有函数）。 |
| `read_logs` | 读取最近的应用运行日志。 |
| `sql_query` | 在数据库上执行只读 SQL 查询。 |
| `manage_config` | 读取/更新配置（config/env.json）。 |
| `validate_spider` | 检查 `rule` 结构和语法。 |
| `check_syntax` | 验证 JS 文件语法。 |
| `restart_service` | 重启 drpy-node 服务（pm2）。 |
| `test_spider_interface` | 测试源的单个接口（首页/一级/二级/搜索/播放）。 |
| `evaluate_spider_source` | 自动化全流程评估：依次测试首页→一级→二级→搜索→播放并评分源的有效性。 |
| `house_verify` | 【仓库专用】验证仓库连接和 TOKEN 可用性。使用其他仓库工具前建议先调用确认配置正确。 |
| `house_file` | 【仓库专用】DS源仓库文件管理。支持：文件列表、上传（自动检测同名替换）、替换、删除、元数据查询、切换公开/私密、更新标签。自动根据源类型打标签（ds/catvod/php/hipy）。需在 config/env.json 配置 HOUSE_TOKEN。 |
