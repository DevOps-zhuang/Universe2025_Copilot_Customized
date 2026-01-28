# GitHub Copilot Agent Instructions for Universe2025_Copilot_Customized

## Architecture Overview
- **Monorepo结构**：包含 `api`（后端）、`frontend`（前端）、`docs`（文档）、`infra`（部署脚本）等目录。
- **核心实体**：总部（Headquarters）、分支（Branch）、订单（Order）、订单明细（OrderDetail）、产品（Product）、供应商（Supplier）、配送（Delivery）。实体关系见 docs/architecture.md 和 README.md。
- **数据流**：前端通过 REST API 与后端交互，API 路由和模型定义在 `api/src/routes/` 和 `api/src/models/`。
- **前端技术**：React 18+、TypeScript、Tailwind CSS、Vite。
- **后端技术**：Express.js、TypeScript、OpenAPI/Swagger。
- **测试与自动化**：Vitest 用于后端测试，Playwright MCP Server 可选用于端到端测试。

## 开发与调试流程
- **安装依赖**：在项目根目录运行 `npm install`。
- **构建项目**：`npm run build` 会同时构建 API 和前端。
- **启动开发环境**：`npm run dev`，会并发启动 API（端口 3000）和前端（端口 5137）。
- **访问前端页面**：浏览器访问 `http://localhost:5137`。
- **访问 API 文档**：浏览器访问 `http://localhost:3000/api-docs`。
- **VS Code 集成**：可用任务面板或 Debug 面板运行 `Start API & Frontend`。

## 项目约定与模式
- **API 路由与模型分离**：每个业务实体有独立的模型和路由文件，便于扩展和维护。
- **Swagger/OpenAPI**：所有 API 自动生成文档，便于前后端联调。
- **前端组件分层**：`src/components/entity/` 下按业务实体分组，表单与列表组件分离。
- **环境变量与配置**：API CORS 配置允许本地前端开发端口（5137），见 API 启动日志。
- **自定义指令与 Agent**：可在 `.github/copilot-instructions.md` 和 `.github/instructions/` 下添加项目或 API 专用指令，提升 AI 生产力。

## 关键文件参考
- `api/src/models/`：后端数据模型定义
- `api/src/routes/`：后端路由与业务逻辑
- `frontend/src/components/`：前端页面与组件
- `docs/architecture.md`：详细架构说明
- `README.md`：项目总览与开发流程

## 示例工作流
- 生成新产品：参考 `docs/design/MonaFigurine.png`，在前端添加产品，API 路由处理新增请求。
- 订单流程：前端下单页面调用 API，后端处理订单与明细，数据流见架构图。
- 测试生成：用 Vitest 或 Playwright 生成和运行测试。

---
如需扩展指令或补充说明，请在本文件或 `.github/instructions/` 下添加。