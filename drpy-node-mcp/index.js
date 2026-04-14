import { randomUUID } from "node:crypto";
import http from "node:http";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import Fastify from "fastify";
import cors from "@fastify/cors";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";

// Import tool modules
import * as fsTools from "./tools/fsTools.js";
import * as spiderTools from "./tools/spiderTools.js";
import * as dbTools from "./tools/dbTools.js";
import * as systemTools from "./tools/systemTools.js";
import * as apiTools from "./tools/apiTools.js";
import * as spiderTestTools from "./tools/spiderTestTools.js";

const serverInfo = {
  name: "drpy-node-mcp",
  version: "1.0.2",
};

const serverCapabilities = {
  capabilities: {
    tools: {},
    prompts: {},
  },
};

// Map tool names to handler functions
const toolHandlers = {
    // FS Tools
    list_directory: fsTools.list_directory,
    read_file: fsTools.read_file,
    write_file: fsTools.write_file,
    delete_file: fsTools.delete_file,
    
    // Spider Tools
    list_sources: spiderTools.list_sources,
    get_routes_info: spiderTools.get_routes_info,
    fetch_spider_url: spiderTools.fetch_spider_url,
    analyze_website_structure: spiderTools.analyze_website_structure,
    get_claw_ds_skill: spiderTools.get_claw_ds_skill,
    guess_spider_template: spiderTools.guess_spider_template,
    debug_spider_rule: spiderTools.debug_spider_rule,
    get_spider_template: spiderTools.get_spider_template,
    get_drpy_libs_info: spiderTools.get_drpy_libs_info,
    validate_spider: spiderTools.validate_spider,
    extract_website_filter: spiderTools.extract_website_filter,
    check_syntax: spiderTools.check_syntax,
    extract_iframe_src: spiderTools.extract_iframe_src,
    
    // API Tools
    get_drpy_api_list: apiTools.get_drpy_api_list,

    // DB Tools
    sql_query: dbTools.sql_query,
    
    // System Tools
    read_logs: systemTools.read_logs,
    manage_config: systemTools.manage_config,
    restart_service: systemTools.restart_service,
    
    // Spider Test Tools
    test_spider_interface: spiderTestTools.test_spider_interface,
    evaluate_spider_source: spiderTestTools.evaluate_spider_source,
};

function setupServerHandlers(server) {
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_directory",
        description: "列出项目中的文件和目录。用于探索项目结构。",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "相对于项目根目录的目录路径（默认: '.'，即根目录）。",
            },
          },
        },
      },
      {
        name: "read_file",
        description: "读取指定文件的内容。对于 DS 格式的加密 JS 源文件会自动进行解密处理，方便阅读源码。",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "相对于项目根目录的文件路径（例如: 'spider/js/test.js'）。",
            },
          },
          required: ["path"],
        },
      },
      {
        name: "write_file",
        description: "写入内容到指定文件。如果父目录不存在会自动创建。常用于保存或修改代码文件。",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "相对于项目根目录的文件路径。",
            },
            content: {
              type: "string",
              description: "需要写入的完整文件内容。",
            },
          },
          required: ["path", "content"],
        },
      },
      {
        name: "delete_file",
        description: "删除指定的文件或目录。请谨慎使用。",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "相对于项目根目录的路径。",
            },
          },
          required: ["path"],
        },
      },
      {
        name: "list_sources",
        description: "列出所有的爬虫源文件（包括 spider/js 和 spider/catvod 目录下的文件）。无参数。",
        inputSchema: {
            type: "object",
            properties: {}
        },
      },
      {
        name: "get_routes_info",
        description: "获取已注册的路由和控制器信息，帮助了解项目 API 入口。无参数。",
        inputSchema: {
            type: "object",
            properties: {}
        },
      },
      {
        name: "get_drpy_api_list",
        description: "获取 drpy-node 完整的 API 接口列表，包含参数和返回示例。无参数。",
        inputSchema: {
            type: "object",
            properties: {}
        },
      },
      {
        name: "analyze_website_structure",
        description: "抓取目标网址的 HTML，并移除无用的 script、style、meta 等标签，返回精简后的 DOM 结构。这能极大降低 token 消耗，帮助 AI 快速分析出正确的 CSS 选择器以编写 ds 源。",
        inputSchema: zodToJsonSchema(
          z.object({
            url: z.string().describe("需要抓取分析的目标网址（必须完整包含 http/https）。"),
            options: z.object({
              method: z.string().optional().describe("HTTP 请求方法，如 'GET' 或 'POST'。"),
              headers: z.record(z.string()).optional().describe("HTTP 请求头键值对，用于模拟浏览器、携带 Cookie 或绕过反爬机制。"),
            }).optional().describe("请求选项（可选）。"),
          })
        ),
      },
      {
        name: "extract_website_filter",
        description: "提取目标网站分类页的筛选条件(filter)字典，自动转换为drpy规则格式。当编写需要筛选的爬虫源时，传入该网站某个包含筛选的分类URL，工具会自动解析其 DOM 并输出符合规范的 filter 配置字典。",
        inputSchema: {
            type: "object",
            properties: {
                url: {
                    type: "string",
                    description: "包含筛选条件的分类页面URL（如 https://dyrsok.com/dianying.html）",
                },
                urls: {
                    type: "array",
                    items: { type: "string" },
                    description: "批量传入多个分类页面的URL，工具会自动聚合提取所有分类的筛选（如优先于 url 参数生效）。"
                },
                gzip: {
                    type: "boolean",
                    description: "是否返回经过 gzip 压缩并转 base64 后的字符串，以减少长筛选字典带来的 Token 消耗。默认为 false。"
                },
                options: {
                    type: "object",
                    description: "请求选项（包含 headers）。同时支持解析常见 CMS（如 MacCMS/苹果CMS）风格的筛选结构。",
                    properties: {
                        headers: { type: "object" },
                    }
                }
            }
        },
      },
      {
        name: "get_claw_ds_skill",
        description: "获取自动化生成 ds 源的 AI 提示词（Prompt）和代码模板。在为用户编写新的 drpy 源时，请先调用此工具获取编写规范和格式。支持 lang 参数指定语言（en/zh），默认英文。",
        inputSchema: {
          type: "object",
          properties: {
            lang: {
              type: "string",
              description: "语言选择：'en' 返回英文版 skills.md，'zh' 返回中文版 skills-zh.md。默认 'en'。",
              enum: ["en", "zh"],
            },
          },
        },
      },
      {
        name: "guess_spider_template",
        description: "快速判断目标网站的源码是否符合 drpy 的内置模板（如 mx, mxpro, 首图, 首图2 等）。这能极大节省写源的代码量。",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "要抓取并分析的目标网址。",
            },
            options: {
              type: "object",
              description: "抓取 URL 时的请求选项（包含 headers）。",
              properties: {
                headers: { type: "object" },
              }
            }
          },
          required: ["url"],
        },
      },
      {
        name: "extract_iframe_src",
        description: "专门用于提取播放页中的 iframe src，辅助 AI 编写 lazy 函数中的直链抓取逻辑。",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "要抓取并分析的播放页网址（如 /play/1-1-1.html）。",
            },
            options: {
              type: "object",
              description: "抓取 URL 时的请求选项（包含 headers）。",
              properties: {
                headers: { type: "object" },
              }
            }
          },
          required: ["url"],
        },
      },
      {
        name: "fetch_spider_url",
        description: "使用 drpy-node 内置的请求库获取指定 URL 的内容。主要用于调试网站连通性、测试请求头、User-Agent 等反爬机制。",
        inputSchema: zodToJsonSchema(
          z.object({
            url: z.string().describe("要抓取的目标网址。"),
            options: z.object({
              method: z.string().optional().describe("HTTP 请求方法（GET, POST 等）。"),
              headers: z.record(z.string()).optional().describe("HTTP 请求头对象（User-Agent, Cookie, Referer 等）。"),
              data: z.any().optional().describe("POST/PUT 请求的 Body 数据。"),
            }).optional().describe("请求选项。"),
          })
        ),
      },
      {
        name: "debug_spider_rule",
        description: "调试 drpy 的爬虫规则（Rule）。可以通过提供 HTML 或 URL，并应用指定的 cheerio 提取规则进行测试。",
        inputSchema: zodToJsonSchema(
          z.object({
            html: z.string().optional().describe("要解析的 HTML 字符串内容（如果提供了 url，则可省略此项）。"),
            url: z.string().optional().describe("要抓取并解析的目标网址（如果提供了 html，则优先使用 html）。"),
            rule: z.string().describe("drpy 规则语法字符串（例如 '.list li', 'a&&href', 'img&&data-src'）。"),
            mode: z.enum(["pdfa", "pdfh", "pd"]).describe("解析模式：'pdfa' (获取列表数组), 'pdfh' (获取 HTML/节点文本), 'pd' (获取并处理 URL 链接)。"),
            baseUrl: z.string().optional().describe("用于解析相对链接的 Base URL（通常与目标网址一致）。"),
            options: z.object({
              method: z.string().optional(),
              headers: z.record(z.string()).optional(),
              data: z.any().optional(),
            }).optional().describe("抓取 URL 时的请求选项（包含 method, headers, data）。"),
          })
        ),
      },
      {
        name: "get_spider_template",
        description: "获取创建新的 drpy JS 源文件的标准代码模板。无参数。",
        inputSchema: {
            type: "object",
            properties: {}
        },
      },
      {
        name: "get_drpy_libs_info",
        description: "获取 drpy 环境中可用的全局辅助函数和库的信息（例如 req, pd, pdfh, jsp 等的使用说明）。无参数。",
        inputSchema: {
            type: "object",
            properties: {}
        },
      },
      {
        name: "read_logs",
        description: "读取应用最近的运行日志。用于排查报错或系统运行状态。",
        inputSchema: {
          type: "object",
          properties: {
            lines: { type: "number", description: "要读取的日志行数（默认 50 行）。" }
          }
        }
      },
      {
        name: "sql_query",
        description: "在项目的数据库上执行只读 SQL 查询。用于诊断数据库数据。",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "要执行的 SQL 语句（如 'SELECT * FROM users LIMIT 10'）。" }
          },
          required: ["query"]
        }
      },
      {
        name: "manage_config",
        description: "读取或更新项目的配置信息（通常位于 config/env.json 中）。",
        inputSchema: {
          type: "object",
          properties: {
            action: { type: "string", enum: ["get", "set"], description: "操作类型：'get' (读取) 或 'set' (更新)。" },
            key: { type: "string", description: "配置键名，支持点语法读取嵌套属性（例如 'system.timeout'）。执行 'get' 时若不传则返回全部配置。" },
            value: { type: "string", description: "要设置的值（当 action 为 'set' 时必填，支持 JSON 字符串形式）。" }
          },
          required: ["action"]
        }
      },
      {
        name: "validate_spider",
        description: "验证 drpy 爬虫源文件的正确性，包括语法检查和 Rule 对象结构验证。",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "相对于项目根目录的爬虫文件路径（例如 'spider/js/test.js'）。",
            },
          },
          required: ["path"],
        },
      },
      {
        name: "check_syntax",
        description: "检查指定 JavaScript 文件的语法是否正确。",
        inputSchema: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "相对于项目根目录的 JS 文件路径。",
            },
          },
          required: ["path"],
        },
      },
      {
        name: "restart_service",
        description: "重启 drpy-node 服务。通常在修改了核心配置后调用（假定使用 pm2 且进程名为 'drpys'）。无参数。",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "test_spider_interface",
        description: "测试指定源的某个接口（首页/一级/二级/搜索/播放）。通过 localDsCore 引擎调用 getEngine 来验证接口返回数据是否正确。支持 home、category、detail、search、play 五个接口的单独测试。",
        inputSchema: {
          type: "object",
          properties: {
            source_name: {
              type: "string",
              description: "源名称，对应 spider/js 目录下的文件名（不含 .js 后缀），例如 '360影视[官]'。",
            },
            interface: {
              type: "string",
              enum: ["home", "category", "detail", "search", "play"],
              description: "要测试的接口类型：home=首页(分类+推荐)，category=一级(分类列表)，detail=二级(详情)，search=搜索，play=播放。",
            },
            class_id: {
              type: "string",
              description: "一级测试时的分类ID（interface=category时使用）。默认 '1'。",
            },
            ext: {
              type: "string",
              description: "一级测试时的筛选参数（base64编码），可选。",
            },
            ids: {
              type: "string",
              description: "二级测试时的影片ID（interface=detail时使用）。多个ID用逗号分隔。",
            },
            keyword: {
              type: "string",
              description: "搜索测试的关键词（interface=search时使用）。默认 '斗罗大陆'。",
            },
            play_url: {
              type: "string",
              description: "播放测试的URL（interface=play时必填）。",
            },
            flag: {
              type: "string",
              description: "播放测试的来源标识（interface=play时可选）。",
            },
          },
          required: ["source_name", "interface"],
        },
      },
      {
        name: "evaluate_spider_source",
        description: "自动化全流程评估源的有效性。自动依次测试首页→一级→二级→搜索→播放，并自动从上级结果中提取下级所需参数（分类ID、影片ID、播放URL）。一级+二级+播放均通过即判定源有效，总分100分（首页20+一级20+二级25+播放25+搜索10）。",
        inputSchema: {
          type: "object",
          properties: {
            source_name: {
              type: "string",
              description: "源名称，对应 spider/js 目录下的文件名（不含 .js 后缀），例如 '360影视[官]'。",
            },
            class_id: {
              type: "string",
              description: "手动指定一级测试的分类ID（可选，默认从首页自动提取第一个分类）。",
            },
            keyword: {
              type: "string",
              description: "搜索测试的关键词（可选，默认 '斗罗大陆'。设为空字符串则跳过搜索测试）。",
            },
            timeout_seconds: {
              type: "number",
              description: "整体超时时间（秒），默认120秒。",
            },
          },
          required: ["source_name"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const handler = toolHandlers[name];

  if (!handler) {
    throw new Error(`Tool not found: ${name}`);
  }

  try {
      return await handler(args);
  } catch (error) {
      return {
          isError: true,
          content: [{ type: "text", text: `Error executing ${name}: ${error.message}` }]
      };
  }
});

const prompts = [
  {
    name: "create_spider_source",
    description: "分析目标网站并生成 drpy DS 爬虫源文件。适用于新建爬虫源的场景。",
    arguments: [
      { name: "url", description: "目标网站首页 URL（如 https://example.com）", required: true },
      { name: "source_name", description: "源文件名称（如 '测试站'，不含 .js 后缀）", required: false },
    ],
  },
  {
    name: "debug_spider_source",
    description: "调试并修复现有爬虫源文件的问题。适用于源文件报错或数据不正确的场景。",
    arguments: [
      { name: "source_name", description: "源文件名称（如 '测试站'，不含 .js 后缀）", required: true },
      { name: "issue", description: "遇到的问题描述（如 '搜索无结果'、'播放链接提取失败'）", required: false },
    ],
  },
  {
    name: "evaluate_source",
    description: "全流程评估爬虫源的有效性（首页→一级→二级→搜索→播放），输出评分报告。",
    arguments: [
      { name: "source_name", description: "源文件名称（如 '测试站'，不含 .js 后缀）", required: true },
      { name: "keyword", description: "搜索测试关键词（默认 '斗罗大陆'）", required: false },
    ],
  },
  {
    name: "analyze_website",
    description: "分析目标网站的结构、模板类型和筛选条件，为编写爬虫源提供参考信息。",
    arguments: [
      { name: "url", description: "目标网站分类页或首页 URL", required: true },
    ],
  },
  {
    name: "system_health_check",
    description: "检查 drpy-node 系统运行状态，包括最近日志、配置信息和路由状态。",
    arguments: [],
  },
  {
    name: "extract_filter",
    description: "从网站分类页提取筛选条件，自动生成 drpy 规则格式的 filter 配置。",
    arguments: [
      { name: "url", description: "包含筛选条件的分类页 URL", required: true },
    ],
  },
  {
    name: "debug_play_link",
    description: "调试播放页的 iframe/直链提取逻辑，分析播放链接的获取方式。",
    arguments: [
      { name: "url", description: "播放页 URL（如 /play/1-1-1.html）", required: true },
    ],
  },
];

const promptHandlers = {
  create_spider_source: (args) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `请帮我为以下网站创建 drpy DS 爬虫源：\n\n网站地址：${args.url}${args.source_name ? `\n源名称：${args.source_name}` : ''}\n\n请按以下步骤操作：\n1. 先用 analyze_website_structure 分析网站 HTML 结构\n2. 用 guess_spider_template 检测是否匹配内置模板\n3. 如果有分类筛选页，用 extract_website_filter 提取筛选配置\n4. 用 get_spider_template 获取标准模板\n5. 根据分析结果编写源文件并保存到 spider/js/ 目录\n6. 用 validate_spider 验证源文件结构\n7. 用 evaluate_spider_source 全流程测试`,
        },
      },
    ],
  }),
  debug_spider_source: (args) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `请帮我调试爬虫源「${args.source_name}」的问题。${args.issue ? `\n问题描述：${args.issue}` : ''}\n\n请按以下步骤排查：\n1. 先读取源文件查看当前代码\n2. 检查 read_logs 看是否有相关错误日志\n3. 用 test_spider_interface 逐个测试各接口（home → category → detail → search → play）\n4. 定位问题并修复\n5. 修复后用 validate_spider 验证语法\n6. 再次测试确认修复成功`,
        },
      },
    ],
  }),
  evaluate_source: (args) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `请全流程评估爬虫源「${args.source_name}」的有效性。${args.keyword ? `\n搜索关键词：${args.keyword}` : ''}\n\n请使用 evaluate_spider_source 工具进行自动化评估，然后根据评分报告：\n- 如果有失败的接口，分析原因并提供修复建议\n- 如果全部通过，总结源的质量情况`,
        },
      },
    ],
  }),
  analyze_website: (args) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `请分析以下网站的结构，为编写爬虫源提供参考：\n\n网站地址：${args.url}\n\n请依次执行：\n1. 用 analyze_website_structure 获取精简 DOM 结构\n2. 用 guess_spider_template 检测是否匹配内置模板\n3. 用 extract_website_filter 尝试提取筛选配置\n4. 综合分析结果，给出网站结构总结和建议的编写方案`,
        },
      },
    ],
  }),
  system_health_check: () => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `请检查 drpy-node 系统的运行状态：\n\n1. 用 read_logs 查看最近的应用日志，关注错误和警告\n2. 用 get_routes_info 检查路由注册情况\n3. 用 manage_config 查看当前配置\n4. 如果发现异常，给出诊断建议`,
        },
      },
    ],
  }),
  extract_filter: (args) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `请从以下网站分类页提取筛选条件：\n\n分类页 URL：${args.url}\n\n请用 extract_website_filter 工具提取筛选配置，然后：\n1. 展示提取到的筛选结构\n2. 如果需要，将其转换为可直接粘贴到 rule 对象中的格式`,
        },
      },
    ],
  }),
  debug_play_link: (args) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `请帮我调试播放页的链接提取：\n\n播放页 URL：${args.url}\n\n请按以下步骤操作：\n1. 用 extract_iframe_src 提取播放页中的 iframe 地址\n2. 用 fetch_spider_url 测试 iframe 地址的连通性\n3. 分析播放链接的获取逻辑，给出 lazy 函数的编写建议`,
        },
      },
    ],
  }),
};

server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return { prompts };
});

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const handler = promptHandlers[name];

  if (!handler) {
    throw new Error(`Prompt not found: ${name}`);
  }

  return handler(args || {});
});
}

function createServer() {
  const server = new Server(serverInfo, serverCapabilities);
  setupServerHandlers(server);
  return server;
}

async function runServer() {
  const mode = process.env.MCP_MODE || process.argv[2] || 'stdio';
  
  if (mode === 'stdio') {
    const server = createServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Drpy Node MCP Server running on stdio");
  } else if (mode === 'sse') {
    const transports = new Map();

    const httpServer = http.createServer(async (req, res) => {
      const url = new URL(req.url, `http://${req.headers.host}`);

      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "*");

      if (req.method === "OPTIONS") {
        res.writeHead(204).end();
        return;
      }

      if (req.method === "GET" && url.pathname === "/sse") {
        const mcpServer = createServer();
        const transport = new SSEServerTransport("/message", res);
        transports.set(transport.sessionId, { server: mcpServer, transport });
        transport.onclose = () => {
          transports.delete(transport.sessionId);
          console.log(`SSE Client disconnected: ${transport.sessionId}`);
        };
        await mcpServer.connect(transport);
        console.log(`SSE Client connected: ${transport.sessionId}`);
        return;
      }

      if (req.method === "POST" && url.pathname === "/message") {
        const sessionId = url.searchParams.get("sessionId");
        const entry = sessionId ? transports.get(sessionId) : [...transports.values()].pop();
        if (!entry) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "No active SSE connection" }));
          return;
        }
        await entry.transport.handlePostMessage(req, res);
        return;
      }

      res.writeHead(404).end();
    });

    const port = process.env.PORT || 57579;
    httpServer.listen(Number(port), '0.0.0.0', () => {
      console.log(`Drpy Node MCP Server (SSE) running on http://localhost:${port}/sse`);
    });
  } else if (mode === 'http') {
    const fastify = Fastify({ logger: true });
    await fastify.register(cors, { origin: true });

    const transports = new Map();

    fastify.all("/mcp", async (request, reply) => {
      const sessionId = request.headers['mcp-session-id'];

      if (sessionId && transports.has(sessionId)) {
        const entry = transports.get(sessionId);
        reply.hijack();
        await entry.transport.handleRequest(request.raw, reply.raw, request.body);
        return;
      }

      if (!sessionId && request.method === 'POST' && isInitializeRequest(request.body)) {
        const mcpServer = createServer();
        const transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          onsessioninitialized: (sid) => {
            transports.set(sid, { server: mcpServer, transport });
          },
        });
        transport.onclose = () => {
          const sid = transport.sessionId;
          if (sid && transports.has(sid)) {
            transports.delete(sid);
          }
        };
        await mcpServer.connect(transport);
        reply.hijack();
        await transport.handleRequest(request.raw, reply.raw, request.body);
        return;
      }

      reply.code(400);
      reply.send({
        jsonrpc: '2.0',
        error: {
          code: -32000,
          message: 'Bad Request: No valid session ID provided',
        },
        id: null,
      });
    });

    fastify.all("/mcp/*", async (request, reply) => {
      const url = new URL(request.url, `http://${request.headers.host}`);
      const sessionId = url.pathname.split('/mcp/')[1] || request.headers['mcp-session-id'];

      if (sessionId && transports.has(sessionId)) {
        const entry = transports.get(sessionId);
        reply.hijack();
        await entry.transport.handleRequest(request.raw, reply.raw, request.body);
        return;
      }

      reply.code(400);
      reply.send({
        jsonrpc: '2.0',
        error: {
          code: -32000,
          message: 'Bad Request: No valid session ID provided',
        },
        id: null,
      });
    });

    const port = process.env.PORT || 57579;
    try {
      await fastify.listen({ port: Number(port), host: '0.0.0.0' });
      console.log(`Drpy Node MCP Server (StreamableHTTP) running on http://localhost:${port}/mcp`);
    } catch (err) {
      fastify.log.error(err);
      process.exit(1);
    }
  } else {
    console.error(`Unknown mode: ${mode}. Use 'stdio', 'sse', or 'http'`);
    process.exit(1);
  }
}

runServer().catch((error) => {
  console.error("Fatal error running server:", error);
  process.exit(1);
});
