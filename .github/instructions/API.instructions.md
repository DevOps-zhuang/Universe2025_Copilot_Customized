# API 指令（Universe2025_Copilot_Customized）

## API 架构与定位
- 后端位于 api/，使用 Express + TypeScript。
- 业务实体模型在 api/src/models/，路由与业务逻辑在 api/src/routes/。
- OpenAPI/Swagger 文档由 api/api-swagger.json 生成并在运行时暴露。

## 关键目录与文件
- api/src/index.ts：API 服务入口与启动逻辑。
- api/src/routes/：按实体划分的 REST 路由（branch、product、order 等）。
- api/src/models/：实体类型/数据结构定义。
- api/src/seedData.ts：初始化数据（开发/演示用）。
- api/api-swagger.json：接口文档快照。

## 开发与调试
- 根目录执行 npm run dev 会并发启动 API（端口 3000）。
- API 文档入口：http://localhost:3000/api-docs。
- CORS 已允许前端开发端口 5137（见启动日志输出）。

## 约定与模式（面向实现）
- 路由与模型分离：新增实体时先在 api/src/models/ 定义数据结构，再在 api/src/routes/ 添加路由与逻辑。
- REST 风格：按实体提供 CRUD 路由（参考现有 routes 目录）。
- 保持与前端对齐：前端通过 REST API 调用（frontend/src/api/），改动接口时同步更新前端调用。

## 参考实体
- Headquarters、Branch、Order、OrderDetail、Product、Supplier、Delivery
  关系与数据流可见 docs/architecture.md。

## 变更提示
- 修改 API 路由时，确保 Swagger 文档（api/api-swagger.json）与实际实现一致。
