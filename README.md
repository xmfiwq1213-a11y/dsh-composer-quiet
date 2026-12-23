# 简洁输入框（Quiet composer）

把插件叠在 DSH 消息输入框里的按钮暂时收起来，让输入栏恢复原生、清爽的布局。本插件是纯客户端 bundle，只调整输入框控件的展示，不卸载、不停用、不删除任何插件，也不改应用安装包。

## 收起哪些按钮

只处理下面这些已识别的插件入口：

- 右侧：提示词优化按钮（`✦ 基础`，slot id `prompt-enhance`）、生图渠道胶囊（`image-provider`）、Image Studio 快捷入口（`image-studio`）、识图开关（`vision-router-mode-toggle`）。
- 左侧：设计台开关（`dsh-design-studio-toggle`）、EAC 设计世界模式选择（`eac-design-world/modes`）。
- 底部活动区：语音输入麦克风（`conversation.input.activity`）。

输入框自带的发送、附件等控件不受影响；语音输入的无界面热键组件也特意保留，只收起可见的麦克风按钮。其他插件新增的按钮、或者以后改了 slot id 的控件，不在自动清理范围内。

## 用法

安装并启用即可，无需配置。想恢复全部按钮：打开「插件」页，停用或卸载「简洁输入框 / Quiet composer」，然后刷新页面。

## 原理与边界

本插件用更低的 `priority` 向同名 slot 单元注册返回 `null` 的渲染器，只替换这些控件的展示，不读取或改写其他插件的 DOM、样式、设置或数据。对 `list` 单元复用同样的条目 id，对 `single` 单元注册独立的空渲染器。它不碰右侧栏、左侧栏、工作区或会话数据。

- 没有 Host 服务、网络请求、第三方依赖、存储写入或遥测。
- 不改变插件启用状态；停用本插件并刷新页面后，输入框恢复原样。
- 入口 id 取自当前 DSH 0.3.0-rc.4；如果第三方插件改版后换了入口位置或 id，可能需要更新本插件。`engines.dsh` 声明了编写时对应的宿主范围。

## 开发

```sh
node --test test/composer-quiet.test.mjs
```

## 文件

- `client.js`：全部行为（依赖为 0 的浏览器模块）。
- `index.js`：不提供能力的 Host 半部。
- `cordis.patch.yml`：DSH bundle 的注册补丁。
- `locale/zh.json`、`locale/en.json`：插件页标题和说明。
- `icon.svg`：透明背景的原创输入栏图标。
- `test/composer-quiet.test.mjs`：基于模拟 slot 的行为与清单测试。

## 许可

[MIT](LICENSE)
