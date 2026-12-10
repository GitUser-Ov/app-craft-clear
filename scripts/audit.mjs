#!/usr/bin/env node
/**
 * App Craft Clear — Automated 22-Rule Auditor
 * Checks: Clear-Cut Liquid Glass (Scheme C), Dual-Glass Material Separation,
 * Natural Skylight Restraint, 4/8px Spacing Rhythm, 5-Point Optical Alignment,
 * Human Copy, Fluid Motion Hygiene, Source Han Font Compliance & XSS Safety.
 *
 * Usage:
 *   node scripts/audit.mjs <path/to/app.html|app.tsx|app.css> [--desktop]
 */

import fs from "node:fs";
import path from "node:path";

const target = process.argv[2];
if (!target || target === "-h" || target === "--help") {
  console.log("Usage: node scripts/audit.mjs <file.html|file.tsx|file.css> [--desktop]");
  process.exit(target ? 0 : 1);
}

const fullPath = path.resolve(target);
if (!fs.existsSync(fullPath)) {
  console.error(`[ERROR] File not found: ${fullPath}`);
  process.exit(1);
}

const ext = path.extname(fullPath).toLowerCase();
const isHtml = ext === ".html" || ext === ".htm";
const raw = fs.readFileSync(fullPath, "utf8");

const codeOnly = raw
  .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\r\n]/g, " "))
  .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\r\n]/g, " "));

const cssSafeCode = isHtml
  ? codeOnly.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) => m.replace(/[^\r\n]/g, " "))
  : codeOnly;
const visibleHtml = isHtml
  ? cssSafeCode.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (m) => m.replace(/[^\r\n]/g, " "))
  : codeOnly;

function findLines(regex, src = codeOnly) {
  const arr = src.split(/\r?\n/);
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    if (regex.test(arr[i])) out.push(i + 1);
  }
  return out;
}

const isDesktopApp =
  process.argv.includes("--desktop") ||
  /(?:windows\s*11|fluent\s*2|win11Window|sidebar|taskbar|main-shell|desktop-workbench)/i.test(codeOnly);

const findings = [];
let score = 100;
function add(level, id, title, penalty, detail, lineNums = []) {
  if (level !== "PASS") score = Math.max(0, score - penalty);
  findings.push({ level, id, title, penalty, detail, lineNums });
}

// C01. Dynamic Viewport (100dvh & viewport-fit=cover)
const bad100vh = findLines(/\b100vh\b/i, cssSafeCode);
const hasVpCover = /viewport-fit\s*=\s*cover/i.test(codeOnly);
const has100dvh = /\b100dvh\b/i.test(cssSafeCode);
if (bad100vh.length > 0) add("FAIL", "C01", "检测到易出问题的 100vh（应统一用 100dvh）", 10, "全部替换为 100dvh", bad100vh.slice(0, 6));
else if (isHtml && (!hasVpCover || !has100dvh)) add("WARN", "C01", "缺少 viewport-fit=cover 或 100dvh", 5, "补齐 viewport-fit=cover 与 100dvh");
else add("PASS", "C01", "动态视口 100dvh 与 viewport-fit=cover 达标", 0, "OK");

// C02. Safe-Area Insets (Mobile)
const hasSafeArea = /env\(\s*safe-area-inset-(?:top|bottom)/i.test(cssSafeCode);
if (!hasSafeArea && !isDesktopApp) add("WARN", "C02", "移动端缺少 safe-area 安全区避让", 5, "增加 env(safe-area-inset-top/bottom)");
else add("PASS", "C02", isDesktopApp ? "桌面端模式（免移动端刘海安全区）" : "已接入移动端安全区避让", 0, "OK");

// C03. Touch Wrapper Detox
const missDetox = [];
if (!/-webkit-tap-highlight-color\s*:\s*transparent/i.test(cssSafeCode)) missDetox.push("tap-highlight");
if (!/user-select\s*:\s*none/i.test(cssSafeCode)) missDetox.push("user-select:none");
if (!/touch-action\s*:/i.test(cssSafeCode)) missDetox.push("touch-action");
if (missDetox.length) add("FAIL", "C03", `触控套壳病残留：缺少 ${missDetox.join(", ")}`, 8, "补齐交互控件去高亮、防误选与 touch-action");
else add("PASS", "C03", "触控套壳病清除底座完备", 0, "OK");

// C04. Scroll Chaining Lock
if (!/overscroll-behavior(?:-y|-x)?\s*:\s*(?:contain|none)/i.test(cssSafeCode)) add("WARN", "C04", "缺少 overscroll-behavior 防滚动穿透", 4, "在主滚动容器加 overscroll-behavior: contain");
else add("PASS", "C04", "已锁死滚动穿透（overscroll-behavior）", 0, "OK");

// C05. Mobile Input >= 16px (Anti-iOS-Auto-Zoom)
const smallInputs = [];
const inputRe = /(?:^|[}\r\n,])\s*[^{}\r\n]*(?:\binput\b|\btextarea\b)[^{}]*\{([^}]*)\}/gi;
let im;
while ((im = inputRe.exec(cssSafeCode)) !== null) {
  if (/range|checkbox|radio/i.test(im[0])) continue;
  const fsM = im[1].match(/font-size\s*:\s*(\d+(?:\.\d+)?)px/i);
  if (fsM && parseFloat(fsM[1]) < 16) smallInputs.push(cssSafeCode.slice(0, im.index).split(/\r?\n/).length);
}
if (smallInputs.length && !isDesktopApp) add("FAIL", "C05", "移动端输入框 font-size < 16px（聚焦会强制放大整页）", 8, "将文本 input/textarea 设为 >= 16px", smallInputs);
else add("PASS", "C05", "输入框字号合规", 0, "OK");

// C06. Ban High-Saturation 3+ Aurora Neon Mesh Slop
const highSatRadials = findLines(/radial-gradient\([^;\n]*rgba\(\s*(?:[0-9]{1,3}\s*,\s*){3}0?\.(?:[5-9]\d?)\s*\)/i, cssSafeCode);
if (highSatRadials.length >= 3) {
  add("FAIL", "C06", `检测到 ${highSatRadials.length} 处高浓度径向彩光（典型 AI 浓彩极光汤）`, 12, "压低背景柔光至 0.16–0.34，还原自然天光空气感", highSatRadials.slice(0, 6));
} else {
  add("PASS", "C06", "背景色彩克制，无多色高浓度极光汤", 0, "OK");
}

// C07. Ban AI Purple/Pink Slop
const purpleSlop = findLines(/#(?:7c3aed|a855f7|c026d3|ec4899|db2777|9333ea)\b/i, cssSafeCode);
if (purpleSlop.length > 0) add("FAIL", "C07", "检测到高频 AI 紫粉渐变色值", 10, "换回自然天蓝、暖象牙与海玻璃青克制配色", purpleSlop.slice(0, 6));
else add("PASS", "C07", "无 AI 紫粉高频雷区色", 0, "OK");

// C08. Ban Thick White Plastic Pillow Bevels (wide white inset ramps)
const thickBevels = findLines(/inset\s+0\s+1[2-9]px\s+2\dpx|inset\s+0\s+[2-9]\dpx/i, cssSafeCode);
if (thickBevels.length > 0) add("FAIL", "C08", "检测到宽幅厚白 inset 塑料枕头内倒角", 10, "收窄为 1px 锐利切割高光丝线，彻底告别塑料泡泡感", thickBevels.slice(0, 6));
else add("PASS", "C08", "边缘薄脆利落，无厚白塑料枕头倒角", 0, "OK");

// C09. Scheme C Clear-Cut 45deg Specular Rim & Interactive Glow
const hasRazorMask = /mask-composite\s*:\s*exclude|-webkit-mask-composite\s*:\s*xor/i.test(cssSafeCode);
const hasPointerGlow = /--mx\b/.test(codeOnly) && /radial-gradient\([^)]*var\(--mx/i.test(cssSafeCode);
if (!hasRazorMask && !hasPointerGlow) add("WARN", "C09", "未检测到表镜无色切割棱（mask-composite: exclude）或指针追光", 6, "建议采用 1px 45° 切割高光棱 + pointermove 悬停蓝/绿追光");
else add("PASS", "C09", "表镜无色切割高光棱与静透明/动追光机制达标", 0, "OK");

// C10. Frosted Glass Micro-Grain Texture (Anti-Plastic Smooth Blur)
const hasBlur = /backdrop-filter\s*:\s*blur\(/i.test(cssSafeCode);
const hasGrain = /feTurbulence|fractalNoise|--grain/i.test(cssSafeCode);
if (!hasBlur) add("WARN", "C10", "未检测到毛玻璃/液态玻璃 backdrop-filter 分层", 5, "在侧栏/浮窗/顶层控件按分层使用 backdrop-filter");
else if (!hasGrain) add("WARN", "C10", "缺少细微纸纹/毛玻璃微噪点（易显 CSS 平滑塑料感）", 5, "用内联 SVG feTurbulence 叠加 1.8%–2.8% 细微颗粒");
else add("PASS", "C10", "双玻璃分层与物理微噪点质感完备", 0, "OK");

// C11. Reduce Transparency Accessibility Fallback
const hasReduceTrans = /reduce-transparency|prefers-reduced-transparency/i.test(codeOnly);
if (!hasReduceTrans) add("WARN", "C11", "缺少降低透明度（Reduce Transparency）实底降级", 5, "补齐 data-reduce-transparency 或 prefers-reduced-transparency 实底模式");
else add("PASS", "C11", "已内置降低透明度实底无障碍回退", 0, "OK");

// C12. 4/8px Spatial Rhythm Tokens
const hasSpaceTokens = /--sp-1\s*:\s*4px/i.test(cssSafeCode) && /--sp-2\s*:\s*8px/i.test(cssSafeCode);
if (!hasSpaceTokens) add("WARN", "C12", "未声明标准 4/8px 间距令牌（--sp-1: 4px / --sp-2: 8px）", 5, "统一使用 4/8/12/16/20/24/32px 空间节奏阶梯");
else add("PASS", "C12", "4/8px 空间节奏令牌完备", 0, "OK");

// C13. Multi-Tier Concentric Corner Radii
const radii = [...cssSafeCode.matchAll(/border-radius\s*:\s*(\d+)px/gi)].map((m) => Number(m[1]));
const distinctRadii = new Set(radii.filter((r) => r >= 4 && r <= 48));
if (distinctRadii.size <= 1 && radii.length >= 4) add("WARN", "C13", "内外圆角缺乏同心梯度层次", 5, "按 R_inner = max(0, R_outer - Padding) 拉开层级");
else add("PASS", "C13", `具备清晰的同心圆角梯度（${distinctRadii.size} 档）`, 0, "OK");

// C14. 5-Point Optical Alignment Markers
const optChecks = [
  /margin-left\s*:\s*-2px/i.test(cssSafeCode),
  /translateX\(\s*1px\s*\)/i.test(codeOnly),
  /align-items\s*:\s*baseline/i.test(cssSafeCode),
  /font-variant-numeric\s*:\s*tabular-nums/i.test(cssSafeCode),
];
const optScore = optChecks.filter(Boolean).length;
if (optScore < 2) add("WARN", "C14", `视觉对齐微调仅命中 ${optScore}/4 项`, 6, "补齐大数字 -2px、播放三角 +1px、baseline 字底对齐与 tabular-nums 等宽");
else add("PASS", "C14", `视觉对齐纪律达标（命中 ${optScore}/4 核心项）`, 0, "OK");

// C15. Ban Ugly Strikethrough on Completed Tasks
const strikeLines = findLines(/text-decoration\s*:\s*line-through/i, cssSafeCode);
if (strikeLines.length > 0) add("FAIL", "C15", "检测到丑陋的删除横线（line-through）", 10, "改为翡翠微星花 + 标题柔和退后 + 完成时间戳", strikeLines.slice(0, 5));
else add("PASS", "C15", "已完成态无删除横线", 0, "OK");

// C16. Ban Physics/Tech Jargon Cluttering Primary Visible Headings
const jargonHeads = findLines(/<(?:h1|h2|button)[^>]*>[^<]*(?:Snell|斯涅尔|菲涅尔|IOR\s*1\.|3D\s*液态玻璃|日光\s*Mica|恒容拉伸比|光枢)[^<]*<\//i, visibleHtml);
if (jargonHeads.length > 0) add("FAIL", "C16", "主界面标题/按钮出现物理术语或自嗨概念词（显 AI 演示味）", 8, "全部改回真实日常人话，调试参数藏入设置图标弹层", jargonHeads.slice(0, 6));
else add("PASS", "C16", "主界面文案回归真实人话，无术语自嗨", 0, "OK");

// C17. Source Han Open-Source Fonts Only (Zero Closed-Source Fallback)
const badFonts = findLines(/(?:Microsoft YaHei|微软雅黑|Segoe UI|PingFang|Hiragino|SF Pro|SF Mono|Helvetica Neue|Consolas|SimHei|SimSun|Arial|Times New Roman|Menlo)/i, cssSafeCode);
const hasSourceHan = /Noto\s+Sans\s+SC|Source\s+Han\s+Sans/i.test(cssSafeCode);
if (badFonts.length > 0) add("FAIL", "C17", "检测到闭源系统字体名（违反 100% 思源字体铁律）", 12, "全部替换为 \"Noto Sans SC\", \"Source Han Sans SC\", sans-serif", badFonts.slice(0, 6));
else if (!hasSourceHan) add("WARN", "C17", "未显式声明思源黑体（Noto Sans SC）", 6, "显式声明 \"Noto Sans SC\", \"Source Han Sans SC\", sans-serif");
else add("PASS", "C17", "100% 开源思源字体合规", 0, "OK");

// C18. Zero Blocking External Font / CDN Imports
const extFonts = findLines(/fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com/i, codeOnly);
if (extFonts.length > 0) add("WARN", "C18", "检测到外链字体/CDN（离线双击打开可能卡顿或失样式）", 5, "改用本地字体栈与零依赖内联实现", extFonts.slice(0, 5));
else add("PASS", "C18", "零外链阻塞依赖，离线双击即开", 0, "OK");

// C19. Zero Raw Emoji Icons in Visible UI (exclude plain monochrome typographic ✕/✓ marks)
const emojiLines = findLines(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2728}-\u{27BF}]/u, visibleHtml);
if (emojiLines.length > 0) add("WARN", "C19", "可见界面检测到 Emoji 充当图标（易显粗糙）", 5, "全部替换为统一线宽内联 SVG 图标", emojiLines.slice(0, 5));
else add("PASS", "C19", "统一线性 SVG 图标，零 Emoji 混排", 0, "OK");

// C20. Tactile :active Press Feedback & Reduced Motion Support
const hasActive = /:active\b/.test(cssSafeCode);
const hasReducedMotion = /prefers-reduced-motion/i.test(cssSafeCode);
if (!hasActive || !hasReducedMotion) add("WARN", "C20", "缺少 :active 按压微反馈或 prefers-reduced-motion 降级", 4, "补齐按压缩放反馈与减弱动态效果媒体查询");
else add("PASS", "C20", "具备触觉按压微反馈与减弱动态无障碍支持", 0, "OK");

// C21. Ban Sluggish Detail Transitions (> 350ms clip-path / modal open)
const slowModal = findLines(/clip-path\s+(?:[4-9]\d{2}|[1-9]\d{3})ms|clip-path\s+0?\.[4-9]\d*s/i, codeOnly);
if (slowModal.length > 0) add("WARN", "C21", "原位缩放动画超过 350ms（易显拖泥带水）", 5, "将详情开合压缩在 180–240ms 内", slowModal.slice(0, 5));
else add("PASS", "C21", "原位缩放响应利落，无拖泥带水", 0, "OK");

// C22. XSS Hygiene (Ban raw user input or unescaped template interpolation into innerHTML)
const xssLines = findLines(/\.innerHTML\s*(?:\+?=)\s*(?:[^;]*(?:value|query|input|raw|prompt|location\.)|`[^`]*\$\{(?!\s*(?:escHtml|escapeHtml|Number|parseInt)\s*\())/i, codeOnly);
if (xssLines.length > 0) add("FAIL", "C22", "疑似存在未转义字符串直拼 innerHTML 的 XSS 风险", 12, "改用 textContent / createElement 或显式 escHtml 转义", xssLines.slice(0, 5));
else add("PASS", "C22", "DOM 渲染安全，无高危 innerHTML 拼接", 0, "OK");

const fails = findings.filter((f) => f.level === "FAIL").length;
const warns = findings.filter((f) => f.level === "WARN").length;
console.log(`\n=== App Craft Clear Audit (22 Rules) — ${path.basename(fullPath)} ${isDesktopApp ? "[Desktop]" : "[Mobile]"} ===`);
for (const f of findings) {
  const tag = f.level === "PASS" ? "PASS" : f.level === "WARN" ? "WARN" : "FAIL";
  const loc = f.lineNums.length ? ` (L${f.lineNums.join(", L")})` : "";
  console.log(`[${tag}] ${f.id} ${f.title}${loc}${f.level !== "PASS" ? ` (-${f.penalty}) -> ${f.detail}` : ""}`);
}
console.log(`\nSCORE: ${score}/100 | FAIL: ${fails} | WARN: ${warns} | VERDICT: ${fails === 0 && score >= 92 ? "PASS" : "NEEDS_FIX"}\n`);
process.exit(fails > 0 || score < 92 ? 1 : 0);
