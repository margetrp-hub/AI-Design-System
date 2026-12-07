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
  { value: "base", label: "静序 · 纯平工作台", description: "零阴影纯平色块分区、1px 发丝边框与高可读极简工作台" },
  { value: "ios", label: "液态 · 玻璃", description: "原生流体折射镜片、悬浮双岛与宽椭圆胶囊" },
  { value: "material", label: "彩阶 · 质感层级", description: "无硬框色调分层、胶囊指示器与柔和浮影" },
  { value: "glass", label: "霜降 · 冰川", description: "冷调霜透磨砂、1px 冰晶/黑金微光描边与克制浮层" },
  { value: "geist", label: "墨界 · 简约黑白", description: "纯黑白高反差、零阴影硬描边与 80px 等宽工程网格" },
  { value: "carbon", label: "格构 · 工业蓝图", description: "绝对直角、底划线输入与深黑顶栏高密网格" },
  { value: "atelier", label: "织光 · 柔光展陈", description: "舒展字阶、漫射光晕与轻柔展陈卡片" },
  { value: "astryx", label: "素构 · 温润纸墨", description: "宣纸微纹、衬线展示大标题与朱印按压质感" },
  { value: "brutal", label: "波普 · 粗野扁平", description: "2px 纯黑实线边框、零模糊硬偏移阴影与高饱和撞色平面" },
  { value: "nexus", label: "玄枢 · 商业中台", description: "浅灰石面、玄炭墨主色、高密经营数据表与沉稳垂直中台" },
]);

export const DEFAULT_PALETTES = Object.freeze([
  { value: "ios", label: "晴空蓝", swatch: "#007AFF" },
  { value: "google", label: "彩阶蓝", swatch: "#0B57D0" },
  { value: "glacier", label: "冰川蓝", swatch: "#0E63E5" },
  { value: "pop", label: "波普撞色", swatch: "#FFD400" },
  { value: "nexus", label: "玄枢炭墨", swatch: "#282828" },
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
    label: "液态 · 玻璃 · 浅色",
    badge: "液态玻璃",
    description: "流体壁纸、透明折射镜片与宽椭圆控件",
    design: "ios",
    palette: "ios",
    mode: "light",
    swatches: ["#e6eefb", "#007aff"],
  },
  {
    id: "ios-liquid-dark",
    label: "液态 · 玻璃 · 深空",
    badge: "液态深空",
    description: "深空夜幕极光搭配中性烟灰透明玻璃与亮晴空蓝",
    design: "ios",
    palette: "ios",
    mode: "dark",
    swatches: ["#090b10", "#0a84ff"],
  },
  {
    id: "google-m3-light",
    label: "彩阶 · 质感 · 浅色",
    badge: "彩阶浅色",
    description: "色调分层无硬框卡片、胶囊高亮与柔和浮影",
    design: "material",
    palette: "google",
    mode: "light",
    swatches: ["#f0f4f9", "#0b57d0"],
  },
  {
    id: "google-m3-dark",
    label: "彩阶 · 质感 · 深空",
    badge: "彩阶深空",
    description: "深炭黑多级表面、天蓝胶囊与夜幕柔和投影",
    design: "material",
    palette: "google",
    mode: "dark",
    swatches: ["#131314", "#a8c7fa"],
  },
  {
    id: "liquid-black-gold",
    label: "霜降 · 黑金",
    badge: "霜降黑金",
    description: "深邃曜石霜透玻璃搭配 24K 香槟金棱线折射光泽",
    design: "glass",
    palette: "black-gold",
    mode: "dark",
    swatches: ["#0b0a08", "#e2be68"],
  },
  {
    id: "astryx-mineral",
    label: "素构 · 烟岚石青",
    description: "暖宣纸底色配烟岚石青矿物感",
    design: "astryx",
    palette: "mineral",
    mode: "light",
    swatches: ["#f3f1ec", "#355a66"],
  },
  {
    id: "pop-brutal",
    label: "波普 · 粗野扁平",
    badge: "波普扁平",
    description: "奶油米白画布搭配 2px 黑框、明黄撞色与硬偏移阴影",
    design: "brutal",
    palette: "pop",
    mode: "light",
    swatches: ["#fffdf5", "#ffd400", "#111111"],
  },
  {
    id: "nexus-console",
    label: "玄枢 · 商业中台",
    badge: "商业中台",
    description: "浅灰石面与玄炭墨主色打造高密沉稳经营驾驶舱",
    design: "nexus",
    palette: "nexus",
    mode: "light",
    swatches: ["#f1f2f4", "#282828"],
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
