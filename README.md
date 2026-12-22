# 星眠 · OC 小说写作最小模板

一个本地优先的 OC（原创角色）小说写作前端框架，基于 Vue 3 + Vite 构建。项目内置三个基础模块：写作台、OC 档案与插件注册中心，数据保存在浏览器本地，不依赖后端服务，适合作为个人 OC 创作工具和本地写作应用的基础框架。

## 功能模块

- **写作台**：本地新建作品，按卷 / 章组织内容，正文编辑、自动保存、章节管理，支持导出整本或单章 TXT。
- **OC 档案**：创建单角色 OC，记录名字、特征签名与简介，支持本地记忆条目管理和简易星点画布展示。
- **插件注册中心**：插件列表与启用开关持久化，支持导入本地插件脚本，通过 `StarSleep.register` 注册插件并挂接自定义钩子。

## 技术栈

- Vue 3
- Vite 5
- Pinia
- Vue Router 4
- IndexedDB（idb）

## 快速开始

需要 Node.js 18 及以上版本。

```bash
npm install
npm run dev
```

构建生产版本：

```bash
npm run build
```

本地预览构建结果：

```bash
npm run preview
```

## 目录结构

```text
.
├── index.html
├── package.json
├── vite.config.js
└── src
    ├── App.vue
    ├── main.js
    ├── api/ai.js                 // OpenAI 兼容请求封装
    ├── components/OCStar.vue     // OC 星点画布组件
    ├── db/index.js               // IndexedDB 数据层
    ├── plugin/pluginRegistry.js  // 插件注册中心
    ├── router/index.js           // 页面路由
    ├── stores/oc.js              // OC 状态与冷却逻辑
    ├── utils/writer.js           // 写作数据模型与导出工具
    └── views
        ├── OCCreate.vue          // OC 创建页
        ├── OCProfile.vue         // OC 档案与本地记忆页
        ├── Plugins.vue           // 插件管理页
        └── writer
            └── WriterIndex.vue   // 写作台
```

## 数据存储

- **IndexedDB**：保存 OC、本地记忆、已删除 OC 记录和作品数据。
- **localStorage**：保存插件启用状态与自定义插件脚本。

所有数据都留在当前浏览器中，不会自动上传到服务器。