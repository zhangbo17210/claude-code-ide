# Claude Code IDE

一个集成了 AI 聊天功能的桌面 IDE，基于 Tauri v2、React 19 和 TypeScript 构建。

## 功能特性

- **AI 聊天** — 支持与 Claude 及 8+ 个 LLM 服务商进行流式对话（Anthropic、OpenRouter、DeepSeek、AWS Bedrock、Google Vertex、SiliconFlow、智谱 GLM、Kimi），支持思维链和工具调用展示。
- **代码编辑器** — 基于 Monaco Editor，支持多标签页、语法高亮和差异对比查看器。
- **文件浏览器** — 树形文件导航，支持目录展开/折叠。
- **Git 集成** — 完整的源代码管理面板：状态查看、差异对比、暂存/取消暂存、提交（支持 AI 自动生成提交信息）、推送/拉取、分支管理。
- **搜索** — 跨工作区的文件内容搜索。
- **主题** — 暗色、亮色和高对比度三种主题，支持原生窗口颜色同步。
- **自定义服务商** — 可添加任意 OpenAI 兼容的 API 端点及自定义模型。

## 截图

> 即将添加

## 环境要求

- [Node.js](https://nodejs.org/) >= 18
- [Rust](https://www.rust-lang.org/tools/install) >= 1.70
- 已安装 [Claude CLI](https://docs.anthropic.com/en/docs/claude-code) 并完成认证（`claude` 命令可在 PATH 中访问）

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式运行
npm run tauri dev

# 生产环境构建
npm run tauri build
```

## 项目结构

```
claude-code-ide/
├── src/                          # 前端（React + TypeScript）
│   ├── components/
│   │   ├── chat/                 # AI 聊天面板、服务商选择器
│   │   ├── editor/               # Monaco 编辑器、差异查看器、标签页
│   │   ├── explorer/             # 文件树
│   │   ├── git/                  # Git 面板、分支选择器
│   │   ├── layout/               # IDE 外壳（活动栏、侧边栏、状态栏）
│   │   ├── search/               # 内容搜索
│   │   └── settings/             # 主题选择器
│   ├── hooks/                    # React Hooks（useClaude、useWorkspace）
│   ├── lib/                      # 客户端库（claude、git、fs、providers）
│   ├── stores/                   # Zustand 状态管理
│   ├── styles/                   # 全局 CSS 主题变量
│   └── types/                    # TypeScript 类型定义
├── src-tauri/                    # 后端（Rust + Tauri v2）
│   └── src/
│       ├── commands/             # Tauri IPC 命令（claude、fs、git、window、workspace）
│       ├── claude/               # Claude CLI 进程管理
│       ├── state.rs              # 共享应用状态
│       └── lib.rs                # 应用构建器和插件注册
├── index.html                    # SPA 入口
├── package.json
└── vite.config.ts
```

## 多服务商支持

应用内置 8 个服务商预设：

| 服务商 | 类别 | 默认模型 |
|--------|------|----------|
| Anthropic | 官方 | Sonnet |
| OpenRouter | 聚合器 | Claude Sonnet 4.6 |
| SiliconFlow | 聚合器 | MiniMax M2.7 |
| DeepSeek | 第三方 | DeepSeek V4 Pro |
| AWS Bedrock | 云服务商 | Claude Sonnet 4.6 |
| Google Vertex AI | 云服务商 | Claude Sonnet 4.6 |
| 智谱 GLM | 第三方 | GLM-5 |
| Kimi | 第三方 | Kimi K2.6 |

也可以添加自定义服务商，支持任意 OpenAI 兼容的 API 端点。

## AI 提交信息

Git 面板支持 AI 自动生成提交信息：

1. 暂存你的更改
2. 选择模板格式（约定式提交、简单、详细、Gitmoji）
3. 点击星形图标生成提交信息
4. 根据需要编辑，然后提交

## 技术栈

| 层级 | 技术 |
|------|------|
| 桌面运行时 | Tauri v2 |
| 前端 | React 19、TypeScript、Vite 6 |
| 状态管理 | Zustand |
| 代码编辑器 | Monaco Editor |
| Markdown 渲染 | react-markdown + remark-gfm |
| 语法高亮 | Prism React Renderer |
| 后端 | Rust、Tokio |
| 文件监听 | notify |
| 进程间通信 | Tauri Commands |

## 许可证

MIT
