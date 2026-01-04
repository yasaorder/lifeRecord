# 人生记录器（Week-based Life Recorder）

## 运行

- 安装依赖：`npm i`
- 开发启动：`npm run dev`
- 单元测试：`npm run test`

## 技术栈

- React + TypeScript + Vite
- IndexedDB（idb）持久化
- Vitest 仅覆盖 domain 层

## 结构

```
src/
  app/              应用入口
  components/       视图组件
  domain/           领域逻辑
  storage/          数据存储
  hooks/            React hooks
  types/            类型定义
  main.tsx          启动入口
index.html
```

## 设计原则

- 渐进式改进、小步可编译可测试
- UI 简洁，复杂度集中在 domain
- 显式数据流，无隐式魔法
- 三种情绪颜色，禁动画与阴影

## MVP 阶段

- Stage1：输入生日，渲染格子并高亮当前周
- Stage2：点击格子编辑并保存颜色与备注
- Stage3：展示已走过周数与人生 24 小时

## 存储

- `profile(id='default')`，唯一用户配置
- `weeks(weekIndex)`，每周记录

## 注意

- 不引入后端与复杂状态管理
- 测试仅覆盖行为，不测 UI
