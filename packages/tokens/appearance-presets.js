export const DEFAULT_FONT_STOPS = Object.freeze([
  { value: 14, label: "较小" },
  { value: 16, label: "标准" },
  { value: 17, label: "偏大" },
  { value: 18, label: "大号" },
]);

export const DEFAULT_FONT_SIZE_STOPS = DEFAULT_FONT_STOPS;

export const DEFAULT_DENSITIES = Object.freeze([
  { value: "comfortable", label: "舒适", description: "均衡舒展留白" },
  { value: "compact", label: "紧凑", description: "高密多行视野" },
]);

export const DEFAULT_DESIGNS = Object.freeze([
  { value: "glass", label: "iOS 液态玻璃", description: "水滴折射、RGB 色散与弹性胶囊" },
  { value: "material", label: "Google M3", description: "色调分层、胶囊指示器与柔和浮影" },
  { value: "base", label: "经典极简", description: "标准均衡工作台" },
  { value: "geist", label: "极简线框", description: "高反差精密网格" },
  { value: "astryx", label: "轻盈层级", description: "柔和圆角景深" },
  { value: "atelier", label: "织光展陈", description: "舒展字阶与轻柔渐变" },
]);

export const DEFAULT_PALETTES = Object.freeze([
  { value: "google", label: "谷歌蓝", swatch: "#0B57D0" },
  { value: "glacier", label: "冰川蓝", swatch: "#0E63E5" },
  { value: "black-gold", label: "黑金流光", swatch: "#D4AF37" },
  { value: "vermilion", label: "和纸朱印", swatch: "#B83828" },
  { value: "mineral", label: "莫兰迪石青", swatch: "#355A66" },
  { value: "neutral-black", label: "中性墨黑", swatch: "#282828" },
  { value: "cobalt", label: "钴蓝", swatch: "#355AE8" },
  { value: "jade", label: "翡翠绿", swatch: "#35765D" },
  { value: "iris", label: "暮紫", swatch: "#675BB2" },
]);

export const DEFAULT_FONTS = Object.freeze([
  {
    value: "geist",
    label: "极简现代",
    sample: "Aa",
    family: "'Geist Variable', 'PingFang SC', sans-serif",
  },
  {
    value: "system",
    label: "系统原生",
    sample: "Aa",
    family: "-apple-system, 'Microsoft YaHei UI', sans-serif",
  },
  {
    value: "editorial",
    label: "雅致衬线",
    sample: "文",
    family: "Georgia, 'Songti SC', serif",
  },
  {
    value: "mono",
    label: "极客等宽",
    sample: "01",
    family: "'Geist Mono Variable', Consolas, monospace",
  },
]);

export const DEFAULT_BUNDLES = Object.freeze([
  {
    id: "ios-liquid-glass",
    label: "iOS 26 液态玻璃 · 冰川",
    badge: "iOS 风",
    description: "水滴棱镜折射、RGB 微色散与通透弹性胶囊",
    design: "glass",
    palette: "glacier",
    mode: "light",
    swatches: ["#e3f1ff", "#0e63e5"],
  },
  {
    id: "google-m3-light",
    label: "Google M3 · 谷歌蓝",
    badge: "Google 风",
    description: "色调分层无硬框卡片、M3 胶囊高亮与柔和浮影",
    design: "material",
    palette: "google",
    mode: "light",
    swatches: ["#f0f4f9", "#0b57d0"],
  },
  {
    id: "google-m3-dark",
    label: "Google M3 · Gemini 深空",
    badge: "Gemini 风",
    description: "深炭黑多级表面、天蓝胶囊与夜幕柔和投影",
    design: "material",
    palette: "google",
    mode: "dark",
    swatches: ["#131314", "#a8c7fa"],
  },
  {
    id: "liquid-black-gold",
    label: "iOS 26 液态玻璃 · 黑金",
    badge: "黑金融合",
    description: "深邃曜石玻璃搭配 24K 香槟金棱线折射光泽",
    design: "glass",
    palette: "black-gold",
    mode: "dark",
    swatches: ["#0b0a08", "#e2be68"],
  },
  {
    id: "astryx-mineral",
    label: "烟岚石青 · 轻盈层级",
    description: "暖宣纸底色配烟岚石青矿物感",
    design: "astryx",
    palette: "mineral",
    mode: "light",
    swatches: ["#f3f1ec", "#355a66"],
  },
]);

export const APPEARANCE_TAB_ORDER = Object.freeze([
  { id: "theme", label: "主题" },
  { id: "style", label: "风格" },
  { id: "typography", label: "字体" },
]);

export const APPEARANCE_MODE_CARDS = Object.freeze([
  {
    value: "light",
    label: "浅色模式",
    sub: "通透明亮",
    bg: "#f3f6fb",
    surface: "#ffffff",
    rail: "#e2e8f0",
    accent: "#0e63e5",
    line: "#334155",
  },
  {
    value: "dark",
    label: "深色模式",
    sub: "低眩护眼",
    bg: "#0e1118",
    surface: "#1a1f2c",
    rail: "#262d3d",
    accent: "#d4af37",
    line: "#cbd5e1",
  },
]);

export function resolveAppearanceBundlePreview(bundle) {
  if (bundle.preview) return bundle.preview;
  const isDark = bundle.mode === "dark";
  const bg = bundle.swatches?.[0] ?? (isDark ? "#0d111a" : "#eff5fc");
  const accent = bundle.swatches?.[1] ?? (isDark ? "#5cb2ff" : "#0e63e5");
  return {
    bg,
    surface: isDark ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.86)",
    accent,
    text: isDark ? "#f1f5f9" : "#1e293b",
    border: isDark ? "rgba(255,255,255,0.16)" : "rgba(15,23,42,0.12)",
    glass: bundle.design === "glass" || bundle.design === "liquid-glass",
  };
}

export function formatAppearanceFontSizeTag(value, stops = DEFAULT_FONT_STOPS) {
  const exact = stops.find((s) => s.value === value);
  if (exact) return exact.label;
  if (value <= 13) return "极小";
  if (value === 15) return "略小";
  if (value >= 19) return "特大";
  return `${value}px`;
}

export function normalizeAppearanceFontMetrics({
  fontSize = 16,
  defaultFontSize = 16,
  minFontSize = 13,
  maxFontSize = 19,
  fontSizeStep = 1,
} = {}) {
  const hasBounds = Number.isFinite(minFontSize) && Number.isFinite(maxFontSize);
  const safeMin = hasBounds ? Math.min(minFontSize, maxFontSize) : 13;
  const safeMax = hasBounds ? Math.max(minFontSize, maxFontSize) : 19;
  const safeStep = Number.isFinite(fontSizeStep) && fontSizeStep > 0 ? fontSizeStep : 1;
  const rawDefault = Number.isFinite(defaultFontSize) ? defaultFontSize : 16;
  const safeDefaultSize = Math.max(safeMin, Math.min(safeMax, Math.round(rawDefault)));
  const rawSize = Number.isFinite(fontSize) ? fontSize : safeDefaultSize;
  const safeSize = Math.max(safeMin, Math.min(safeMax, Math.round(rawSize)));
  const rangeSpan = Math.max(1, safeMax - safeMin);
  const fillPercent = ((safeSize - safeMin) / rangeSpan) * 100;
  const tickCount = Math.max(2, Math.floor(rangeSpan / safeStep) + 1);
  return {
    safeMin,
    safeMax,
    safeStep,
    safeDefaultSize,
    safeSize,
    rangeSpan,
    fillPercent,
    tickCount,
  };
}
