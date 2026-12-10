# 活体微交互、去 AI 味细节与安全底座清单

## 1. `0.20s` 双向原位缩放（零重影铁律）

- 打开/关闭总时长控制在 **`180–240ms`**（严禁 `> 350ms` 拖泥带水）。
- 使用 `getBoundingClientRect()` 计算来源行位置并用 `clip-path: inset(top right bottom left round 18px)` 原地展开至 `inset(0 round 0)`，关闭时反向缩回原坐标。
- **零重影互斥淡入淡出**：旧行克隆文字在 `0–55ms` 彻底降为 `opacity: 0` → 中间留白隔离 → 详情正文在 `95–205ms` 才开始浮现，逐帧无双层文字叠影。

## 2. 耐看细腻组件替换表

| 旧式 AI 生硬做法 | App Craft Clear 升级做法 |
| :--- | :--- |
| 完成任务加 `line-through` 删除横线 | 复选框周围绽放 8 粒轻柔翡翠星花 + 标题柔和退后（`opacity: 0.44`）+ `完成于 HH:MM` 时间戳 |
| 呼吸页一个实心黑圈里写大黑字「吸气」 | 三段极细进度弧 + 发光滑行水珠 + 三层旋转羽化蓝青呼吸光环 + 清透小露珠与轻体细字 |
| 启动转圈圈或浮夸光爆 | `~1.3s` 两颗水滴相向融合 → 棱镜光圈丝滑推开主界面（`border-radius: inherit`） |
| 静态文本框一次全糊出来 | 语音速记逐字从轻度虚焦（`blur(6px)`）柔滑合焦浮现 + 实时低饱和波形 |
| 首页摆满物理术语与主题大按钮 | 100% 日常人话（今天 / 象限 / 速记 / 专注），深浅色、通透度、降透与重播开屏统统藏进右上角小设置图标 |

## 3. L0 底座与安全红线

- **XSS 防护**：任何用户输入（新增待办、速记、搜索词）一律使用 `textContent` 或转义函数 `escHtml`，**严禁**直接拼进 `innerHTML`。
- **100% 开源思源字体**：`"Noto Sans SC", "Source Han Sans SC", sans-serif`，零微软/苹果闭源字体名、零外链字体 `@import`、零 Emoji 图标（全部用统一线性 SVG）。
- **无套壳病**：`viewport-fit=cover`、`100dvh`（禁 `100vh`）、`env(safe-area-inset-*)`、`-webkit-tap-highlight-color: transparent`、`user-select: none`、`touch-action`、`overscroll-behavior: contain`、移动端输入框 `>= 16px`、`:active` 按压反馈、`@media (prefers-reduced-motion: reduce)`。
