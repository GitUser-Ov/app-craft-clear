# 材质分家与表镜无色液态玻璃 CSS 配方

## 1. 四层材质分工速查

| 层级 | 角色 | 浅色基准 | 深色基准 | 核心禁忌 |
| :--- | :--- | :--- | :--- | :--- |
| **Z0 天光底** | 环境空气感 | 极淡天蓝(`0.26–0.34`) + 暖象牙(`0.22–0.28`) + 海玻璃青(`0.16–0.22`) 叠 `#E6ECF2` / `#F3F5F8` | `#0B0F15` + 极淡冷蓝/翡翠暗光(`0.10–0.18`) | 禁 3–4 团 `>=0.50` 浓彩极光；禁紫粉 `#7C3AED/#EC4899`；禁波纹丝带 AI 壁纸 |
| **Z1 阅读卡** | 承载 80%+ 文字列表 | `rgba(255,255,255,0.78–0.84)` + `1px solid rgba(16,40,68,0.068)` | `rgba(255,255,255,0.05)` + `1px solid rgba(255,255,255,0.08)` | 禁 5 层宽白 `inset` 塑料枕头边；禁高饱和全员彩影 |
| **Z1.5 主角透镜** | 全屏仅 1–3 处 | 减浓 55%+ 青蓝/翡翠柔光藏于玻璃内部 | 深海微冷蓝/翡翠内光 | 全屏不可超过 3 处 |
| **Z2 标准毛玻璃** | 侧栏/菜单/临时浮窗 | `blur(24–64px)` + `2.5%` SVG `feTurbulence` 微噪点 | 深色半透 + 同等微噪点 + 固定深黑 `Smoke` 遮罩 | 禁不加微噪点导致廉价塑料平滑感 |
| **Z3 表镜液态玻璃** | 导航/按钮/滑块/水球 | `rgba(255,255,255,0.46)` + `mask-composite: exclude` `1px` 45° 亮棱 | `rgba(255,255,255,0.055)` + 同款 45° 亮棱 | 禁上下双条厚白糖果高光（塑料泡泡感）；禁玻璃叠玻璃 |

---

## 2. 表镜无色切割按钮核心 CSS（Scheme C · 静平动液）

```css
/* 45° 1px 锐利切割高光棱（不占内部空间、不发糊） */
.lg-rim { position: relative; }
.lg-rim::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  z-index: 2;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 1) 0%,
    rgba(15, 24, 36, 0.14) 44%,
    rgba(15, 24, 36, 0.11) 60%,
    rgba(255, 255, 255, 0.94) 100%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}

/* 静止透明无色，悬停/按下由 --mx/--my 触发蓝光追随 */
.lg-btn-accent {
  position: relative;
  overflow: hidden;
  border: none;
  border-radius: 999px;
  height: 36px;
  padding: 0 22px 1px; /* 视觉微抬 1px */
  background-color: rgba(255, 255, 255, 0.46);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  box-shadow: 0 1px 2px rgba(15,24,36,0.055), 0 8px 22px -12px rgba(15,24,36,0.16);
  color: #141C26;
}
.lg-btn-accent.has-ico { padding-left: 18px; } /* 视觉平衡带图标侧 */
.lg-btn-accent:hover {
  background-color: rgba(255, 255, 255, 0.66);
  background-image: radial-gradient(
    112px circle at var(--mx, 50%) var(--my, 20%),
    rgba(120, 192, 255, 0.36) 0%,
    transparent 72%
  );
}
.lg-btn-accent:active { transform: scale(0.965); }
```

配套极简追光 JS（6 行）：

```js
document.querySelectorAll(".lg-btn-accent, .lg-btn-clear").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
    el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
  });
});
```

---

## 3. 无障碍降透回退（Reduce Transparency）

```css
[data-reduce-transparency="true"] .card,
[data-reduce-transparency="true"] .lg-btn-accent {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  background-color: var(--card-solid, #FFFFFF) !important;
}

@media (prefers-reduced-transparency: reduce) {
  .card,
  .lg-btn-accent {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    background-color: var(--card-solid, #FFFFFF) !important;
  }
}
```
