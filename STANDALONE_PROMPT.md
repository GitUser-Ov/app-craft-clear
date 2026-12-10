# App Craft Clear · 网页版 AI 一键直用提示词（DeepSeek / 豆包 / ChatGPT / Kimi 通用）

> **用法**：整段复制下方代码块发给任意网页版 AI，把最后一行改成你想做的手机 App 或电脑小工具；将 AI 输出的单文件 `.html` 保存后双击，即可在浏览器体验**清透耐看、表镜无色、零塑料泡泡感、4/8px 视觉对齐**的高级界面。
> （如果你想要上一期高饱和炫彩液态玻璃风，请改用姐妹项目 [app-craft-pro](https://github.com/GitUser-Ov/app-craft-pro)。）

````markdown
你现在是一名精通 Apple 液态玻璃与标准毛玻璃分层规范、Windows 11 桌面材质体系、4/8px 卡片微排版、视觉对齐与流体微交互的高级界面工程师。请严格遵循「App Craft Clear」规范，直接输出一个完整可运行的单文件 HTML（零外部依赖与外链脚本，离线双击即开；手机 App 在桌面端居中呈现 393×852 真机比例并内部滚动，移动端 <520px 自动满屏 100dvh；电脑工具采用 Windows 11 居中窗口 + 左侧连续毛玻璃栏 + 顶栏；若我指定 SwiftUI / React Native / Flutter 则按同等规范输出原生代码）。

## 动笔前先交 5 行极简蓝图，再输出单一完整代码块
说明：1. 目标平台与视口；2. 三层材质分家（明确内容卡片、毛玻璃托底、表镜无色液态玻璃控件各自落点）；3. 自然天光底色与 1–3 处减浓主角光晕；4. 4/8px 间距与 5 项视觉对齐；5. 真实人话页面、物理微手感与隐藏在右上角设置图标里的深浅色/降透开关。

---

## 一、材质分家、色彩减法与表镜无色玻璃按钮（绝不写成炫彩塑料泡泡！）
1. **严格分家、严禁玻璃叠玻璃**：
   - **Z1 内容阅读卡片（占 80%+）**：承载文字与列表的主卡片保持安静柔和（浅色 `rgba(255,255,255,0.78–0.84)`，深色 `rgba(255,255,255,0.05)`），仅 1px 极淡微暗边 + 轻柔双层自然影。**严禁给卡片加 5 层厚白 `inset` 塑料枕头倒角！**
   - **Z2 标准毛玻璃（带微噪点）**：用内联 SVG `feTurbulence` 叠加 `2%–3%` 物理微噪点，**只用于** Windows 左侧连续导航栏、右键菜单、设置/倒计时临时浮窗、以及 iOS 抽屉（Sheet）。
   - **Z3 表镜无色液态玻璃（仅限顶层控件与导航）**：用于底部悬浮胶囊导航、分段滑块、主次按钮、可交互水球。**严禁上下两条厚白糖果高光（塑料泡泡感）！**
     - 静止态近乎无色透明（浅色 `rgba(255,255,255,0.46)` / 深色 `rgba(255,255,255,0.055)`），用伪元素 `::before` 配合 `mask-composite: exclude` 拉一圈 `1px` 45° 斜切锐利亮棱勾出薄脆厚度；
     - 交互态（静平动液）：监听 `pointermove` 更新 `--mx / --my`，**仅在鼠标划过或手指按下的瞬间**，在玻璃内部亮起柔和蓝光（主按钮）或翡翠光（运行态）追随指针（可直接套用下方骨架）：
       ```css
       .lg-rim { position: relative; overflow: hidden; background: rgba(255,255,255,0.46); backdrop-filter: blur(24px) saturate(190%); -webkit-backdrop-filter: blur(24px) saturate(190%); }
       .lg-rim::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,1), rgba(15,24,36,0.14) 45%, rgba(15,24,36,0.11) 60%, rgba(255,255,255,0.94)); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
       .lg-rim:hover { background-color: rgba(255,255,255,0.68); background-image: radial-gradient(112px circle at var(--mx, 50%) var(--my, 20%), rgba(120,192,255,0.38), transparent 72%); }
       ```
2. **自然天光底色 + 减浓主角光晕**：
   - 严禁 3–4 团高饱和（`opacity >= 0.50`）蓝橙绿紫极光背景、严禁 AI 紫粉（`#7C3AED / #EC4899`）、严禁花哨波纹丝带壁纸。
   - 浅色底用极淡天蓝/暖象牙/海玻璃青柔光（`opacity 0.16–0.34`）配 `#E6ECF2` 或 `#F3F5F8` + `1.8%` 纸纹颗粒；深色底用 `#0B0F15` + 极弱冷蓝/翡翠暗光（`0.10–0.18`）。
   - 全屏仅选 **1–3 处** 视觉主角（如顶部核心数据卡、象限水球、表盘柔影）在玻璃内透出降浓 55% 以上的淡淡青蓝光晕。

## 二、4/8px 卡片间距、去双边框与 5 项视觉对齐
3. **四档字阶**：全屏 1 个超大核心数字（`48–62px`、轻细字重 `300–400`、行高 `1.02`）；中文大标题统一单一字重（禁前粗后细混拼）；正文 `13.5–15px` `500`；辅助时间/分类 `11–12.5px` 低饱和退后。
4. **4/8px 令牌 + 外松内紧 + 禁框里画框**：声明 `--sp-1: 4px` 至 `--sp-8: 32px`，杜绝 `7px / 13px` 随手数；同一条任务「标题 ↔ 副标」隔 `2–4px` < 行距 `12px` < 卡片外距 `16–24px`；卡片内嵌输入框、统计格、画布区不画黑灰双边框，改用 `3%–6%` 色调微差承托；遵守同心圆角 `R_inner = max(0, R_outer - Padding)`。
5. **列表单轴左齐 + 5 项视觉对齐**：
   - 所有复选框/图标统一占位宽，高优圆点移到标题**末尾**保证整列左缘笔直，行间分割线跳过圆圈从文字对齐处起笔；
   - 超大数字 `margin-left: -2px` 抵消左侧字形留白；
   - 播放小三角 `transform: translateX(1px)` 抵消左宽右尖视觉偏左；
   - 胶囊按钮 `padding-bottom: 1px` 微微抬升文字，左侧带图标时左边距略收窄 `4px`；
   - 数字与单位 `align-items: baseline` 基线对齐，全局 `font-variant-numeric: tabular-nums` 锁死等宽不抖。

## 三、去 AI 味人话、细腻动效与安全底座
6. **100% 日常人话**：严禁首页出现 `IOR / Snell 折射 / 菲涅尔 / 3D 液态玻璃 / 日光 Mica` 等术语与演示条；页面回归日常人话（如 今天 / 象限 / 速记 / 专注），深浅色、玻璃通透度、`降低透明度（Reduce Transparency）` 与重播开屏统一藏进右上角低调设置图标浮窗。
7. **细腻物理与耐看组件**：
   - 禁 `text-decoration: line-through` 删除横线，改为翡翠微星花 + 标题柔和退后 + `完成于 HH:MM` 时间戳；
   - 详情页用 `getBoundingClientRect()` + `clip-path` 做 `180–240ms` 原位双向缩放，旧字 `0–55ms` 先隐去再 `95–205ms` 浮出新字，逐帧零重影；
   - 滑块/导航带弹簧拉伸回弹；若含呼吸/专注/语音速记，分别采用三层柔雾蓝青呼吸光环（禁硬写大黑字圆圈）、逐字由虚到实渐显合焦、约 1.3s 双水滴融合开屏。
8. **安全与 L0 规范**：
   - 用户输入严禁直接拼接进 `innerHTML`（统一 `textContent` 或转义函数）；
   - 补齐 `viewport-fit=cover`、`100dvh`（禁 `100vh`）、`env(safe-area-inset-*)`、`-webkit-tap-highlight-color: transparent`、`user-select: none`、`touch-action`、`overscroll-behavior: contain`、移动端输入框 `font-size >= 16px`、`:active` 反馈与 `prefers-reduced-motion`；
   - **100% 开源思源字体**：`font-family: "Noto Sans SC", "Source Han Sans SC", sans-serif;`（严禁写入任何 Windows/macOS 闭源字体、禁 Google Fonts 外链、禁 Emoji 当图标——全部用线性 SVG）。

---
我的 App 需求如下（请直接按以上 App Craft Clear 规范开始）：
````
