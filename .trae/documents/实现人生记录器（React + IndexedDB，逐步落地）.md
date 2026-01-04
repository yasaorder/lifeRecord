## 项目初始化

* 在 `d:\pycharmprogram\lifeRecord` 内初始化 Vite + React + TypeScript 项目，直接作为根目录工程。

* 安装依赖：`react`、`react-dom`、`idb`（轻封装 IndexedDB，符合“没有 ORM，没有 magic”）；开发依赖：`vite`、`typescript`、`vitest`。

* 说明：设计文档示例的 `db.version(1).stores(...)` 是 Dexie 风格，但总原则指定使用 `idb`，本实现按原则选 `idb`，API 更朴素。

## 目录结构

* 使用文档建议结构（命名对齐当前目录名 `lifeRecord`）：

```
src/
  app/
    App.tsx
    routes.tsx
  components/
    LifeGrid.tsx
    WeekCell.tsx
    WeekEditor.tsx
    StatsPanel.tsx
  domain/
    life.ts
    week.ts
    emotion.ts
  storage/
    db.ts
    weekRepo.ts
    profileRepo.ts
  hooks/
    useLife.ts
  types/
    index.ts
  main.tsx
index.html
```

* 复杂度集中在 `domain/`；UI 保持 dumb。

## 核心数据模型（冻结接口）

* `UserProfile`：`{ id: 'default', birthDate: string(YYYY-MM-DD), lifespan: number }`

* `Emotion`：`'happy' | 'neutral' | 'hard'`

* `WeekRecord`：`{ weekIndex: number, emotion: Emotion, note: string, updatedAt: number }`

## 领域逻辑（最重要）

* 常量：`WEEK_MS = 7 * 24 * 60 * 60 * 1000`，`TOTAL_WEEKS = lifespan * 52`（默认 5200）。

* `calcWeekIndex(birthDate: Date, now = new Date())`：`floor((now.getTime() - birthDate.getTime()) / WEEK_MS)`；出生当周为 0。

* `calcLifeProgress(birthDate: Date, lifespan = 100)`：返回 `{ livedWeeks, currentHour: floor((livedWeeks / (lifespan*52)) * 24) }`。

* 生成渲染数据：`buildWeeks(lifespan, records, livedWeeks)` 返回 0..TOTAL\_WEEKS-1 的数组，包含是否已到达、情绪、是否有记录，用于 `LifeGrid`。

## 存储层（IndexedDB / idb）

* `db.ts`：使用 `idb.openDB('life-record', 1, upgrade)`，创建两个 objectStore：`profile(keyPath='id')`、`weeks(keyPath='weekIndex')`。

* `profileRepo.ts`：`getProfile() / saveProfile(profile)`；固定 `id='default'`。

* `weekRepo.ts`：`saveWeek(record) / getWeek(weekIndex) / getWeeks(range?)`。

* 无 ORM，无隐式魔法；所有函数显式返回 Promise。

## 组件实现

* `App.tsx`：顶层状态（`profile`、`weeks`、`livedWeeks`），布局包含：出生日期输入（若未设置）、`StatsPanel`、`LifeGrid`、`WeekEditor`。

* `LifeGrid.tsx`：

  * 使用 `CSS Grid`：行=年（`lifespan` 行），列=周（52 列）。

  * 渲染 5200 个格子：`weeks.map(w => <WeekCell key={w.index} ... />)`。

  * 高亮当前周（`index === livedWeeks`）。

* `WeekCell.tsx`：只关心三件事：是否已到达、是否有记录、情绪颜色；点击打开编辑器。

* `WeekEditor.tsx`：Modal/Drawer，本地 state，保存时写 `weekRepo`；不做自动保存/草稿。

* `StatsPanel.tsx`：只展示：已走过 X 周、人生 24 小时、（简单）睡眠估算占比。

* `routes.tsx`：MVP 单页占位，无真实路由逻辑。

## 样式策略

* 仅三种情绪颜色（如：happy=#4caf50、neutral=#9e9e9e、hard=#f44336）。

* 禁用动画、不做阴影；格子尺寸固定：`12px`，留白优先。

* 当前周添加边框高亮；未到达的周使用淡色（如 `opacity: .3`）。

## 测试策略

* 使用 Vitest，仅对 `domain` 层：

  * `week.test.ts`：`calcWeekIndex` 正确；边界 0 周 / 5199 周；跨闰年不受自然周影响。

  * `life.test.ts`：`calcLifeProgress` 映射到 24 小时正确。

* UI 不做自动化测试。

## MVP 开发阶段与完成标准

* Stage 1：时间 → 格子

  * 内容：输入出生日期；计算 `weekIndex`；Grid 正确渲染并高亮当前周。

  * 完成标准：任意生日都对得上当前周；页面无错误；`domain` 测试全绿。

* Stage 2：记录一周

  * 内容：点击格子，弹出小窗口，能看到记录和备注；点击格子窗口右上角的编辑 ，即可编辑 ，点击编辑下方的保存，即可保存；颜色回填；再次打开，点击查看，

  * 完成标准：保存/读取稳定；刷新后数据仍在（IndexedDB）。

* Stage 3：人生视角

  * 内容：展示已走过周数；人生 24 小时指示；基础睡眠估算（例如固定 8h）。

  * 完成标准：数值与 `domain` 一致；UI 简洁清晰。

* Stage 4（可选）：小记录条

  * 独立组件，不影响核心；后续再做。

## 验证与预览

* 运行开发服务器查看 Grid 与高亮；交互验证 WeekEditor 的保存/回填。

* 运行测试（`vitest`）确保 `domain` 全绿，符合“测试驱动、行为优先”。

## 关键决策与原则对齐

* 组合优于继承：组件通过 props 与 hooks 组合，不用单例。

* 显式优于隐式：所有数据流与依赖显式传递，存储层函数命名清晰。

* 渐进式改进：阶段性推进，每次小改动均可编译并通过测试。

* 工具最小化：不引入 Redux、不引入 UI 框架；保持“无聊且可维护”。

## 交付物

* 完整前端项目结构与源码。

* `domain` 层测试用例与结果截图（运行后）。

* 简短 README：说明技术栈、运行方式、约束与未来扩展点。

确认后我将按上述阶段在当前目录直接创建工程、实现代码与测试，并启动本地预览。
