# Claude Code IDE

A desktop IDE with integrated AI chat, built with Tauri v2, React 19, and TypeScript.

## Features

- **AI Chat** — Streaming conversations with Claude and 8+ LLM providers (Anthropic, OpenRouter, DeepSeek, AWS Bedrock, Google Vertex, SiliconFlow, Zhipu GLM, Kimi). Supports thinking blocks and tool-use display.
- **Code Editor** — Monaco Editor with multi-tab support, syntax highlighting, and diff viewer.
- **File Explorer** — Tree-view file navigation with directory expand/collapse.
- **Git Integration** — Full source control panel: status, diff, stage/unstage, commit (with AI-generated messages), push/pull, branch management.
- **Search** — File content search across the workspace.
- **Themes** — Dark, Light, and High-Contrast themes with native window color sync.
- **Custom Providers** — Add any OpenAI-compatible API endpoint with custom models.

## Screenshots

> Coming soon

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [Rust](https://www.rust-lang.org/tools/install) >= 1.70
- [Claude CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated (`claude` command available in PATH)

## Getting Started

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

## Project Structure

```
claude-code-ide/
├── src/                          # Frontend (React + TypeScript)
│   ├── components/
│   │   ├── chat/                 # AI chat panel, provider selector
│   │   ├── editor/               # Monaco editor, diff viewer, tabs
│   │   ├── explorer/             # File tree
│   │   ├── git/                  # Git panel, branch selector
│   │   ├── layout/               # IDE shell (activity bar, sidebar, status bar)
│   │   ├── search/               # Content search
│   │   └── settings/             # Theme selector
│   ├── hooks/                    # React hooks (useClaude, useWorkspace)
│   ├── lib/                      # Client libraries (claude, git, fs, providers)
│   ├── stores/                   # Zustand state stores
│   ├── styles/                   # Global CSS with theme variables
│   └── types/                    # TypeScript type definitions
├── src-tauri/                    # Backend (Rust + Tauri v2)
│   └── src/
│       ├── commands/             # Tauri IPC commands (claude, fs, git, window, workspace)
│       ├── claude/               # Claude CLI process management
│       ├── state.rs              # Shared application state
│       └── lib.rs                # App builder and plugin registration
├── index.html                    # SPA entry point
├── package.json
└── vite.config.ts
```

## Multi-Provider Support

The app comes with 8 built-in provider presets:

| Provider | Category | Default Model |
|----------|----------|---------------|
| Anthropic | Official | Sonnet |
| OpenRouter | Aggregator | Claude Sonnet 4.6 |
| SiliconFlow | Aggregator | MiniMax M2.7 |
| DeepSeek | Third Party | DeepSeek V4 Pro |
| AWS Bedrock | Cloud | Claude Sonnet 4.6 |
| Google Vertex AI | Cloud | Claude Sonnet 4.6 |
| Zhipu GLM | Third Party | GLM-5 |
| Kimi | Third Party | Kimi K2.6 |

You can also add custom providers with any OpenAI-compatible API endpoint.

## AI Commit Messages

The Git panel supports AI-powered commit message generation:

1. Stage your changes
2. Select a template format (Conventional, Simple, Detailed, Gitmoji)
3. Click the star icon to generate a commit message
4. Edit if needed, then commit

## Tech Stack

| Layer | Technology |
|-------|------------|
| Desktop Runtime | Tauri v2 |
| Frontend | React 19, TypeScript, Vite 6 |
| State Management | Zustand |
| Code Editor | Monaco Editor |
| Markdown | react-markdown + remark-gfm |
| Syntax Highlighting | Prism React Renderer |
| Backend | Rust, Tokio |
| File Watching | notify |
| IPC | Tauri Commands |

## License

MIT
