# 转换为 Android App 改造计划

将当前 Web 应用改造为单机版 Android 应用，移除多账户登录系统，并配置移动端适配。

## 1. 移除账户系统 (单机化)
- **修改 `useAuth.ts`**:
    - 移除登录/注册逻辑。
    - 初始化时自动返回一个默认的本地用户（ID: `local_user`，用户名: `我`）。
    - 确保 `useLife` 等钩子函数能获取到这个默认用户 ID，从而正常加载数据。
- **修改 `App.tsx`**:
    - 移除 `<AuthView />` 组件的引用和渲染逻辑。
    - 移除顶部的 "退出" 按钮。
    - 确保应用启动即进入主界面。

## 2. 移动端 UI 适配
- **修改 `index.html`**:
    - 优化 `viewport` meta 标签，禁止用户缩放，确保在手机屏幕上以 App 比例显示。
- **修改 `index.css`**:
    - 添加全局样式禁止文本长按选中（`user-select: none`），提升原生 App 体验。
    - 移除点击高亮效果（`-webkit-tap-highlight-color`）。
    - 增加安全区域适配（针对刘海屏/全面屏）。

## 3. 集成 Capacitor (Android 容器)
- **安装依赖**:
    - 安装 `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`。
- **初始化配置**:
    - 初始化 Capacitor 项目（App ID: `com.liferecord.app`）。
    - 配置 `capacitor.config.ts` 指向构建目录 `dist`。
- **添加 Android 平台**:
    - 执行 `npx cap add android` 生成 Android 工程目录。

## 执行结果
完成上述修改后，你将获得一个可以直接通过 Android Studio 打包为 APK 的项目结构。
- 现有数据将保存在手机本地的 IndexedDB 中。
- 打开 App 直接显示人生格子，无需登录。
