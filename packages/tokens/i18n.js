export const DEFAULT_LOCALE = "zh-CN";

export const SUPPORTED_LOCALES = Object.freeze([
  Object.freeze({
    code: "zh-CN",
    label: "简体中文",
    nativeLabel: "简体中文",
    shortLabel: "中文",
    dir: "ltr",
  }),
  Object.freeze({
    code: "en-US",
    label: "English",
    nativeLabel: "English",
    shortLabel: "EN",
    dir: "ltr",
  }),
  Object.freeze({
    code: "ja-JP",
    label: "日本語",
    nativeLabel: "日本語",
    shortLabel: "JA",
    dir: "ltr",
  }),
  Object.freeze({
    code: "ar-SA",
    label: "العربية",
    nativeLabel: "العربية",
    shortLabel: "AR",
    dir: "rtl",
  }),
]);

export const UI_MESSAGES = Object.freeze({
  "zh-CN": Object.freeze({
    common: Object.freeze({
      close: "关闭",
      cancel: "取消",
      confirm: "确认",
      reset: "重置",
      details: "详情",
      collapse: "收起",
      all: "全部",
    }),
    locale: Object.freeze({
      switcherLabel: "界面语言切换",
      zhCN: "简体中文",
      enUS: "English",
      jaJP: "日本語",
      arSA: "العربية",
    }),
    presence: Object.freeze({
      idle: "待命",
      connecting: "连接中",
      listening: "聆听中",
      thinking: "思考中",
      speaking: "回应中",
      disconnected: "已断开",
    }),
    taskLifecycle: Object.freeze({
      ready: "已就绪",
      queued: "排队中",
      running: "运行中",
      succeeded: "已完成",
      failed: "已失败",
      unknown: "状态未知",
      manual: "待人工处理",
      interrupted: "已中断",
    }),
    canvas: Object.freeze({
      toolbarLabel: "画布视口控制",
      modeGroupLabel: "交互模式",
      selectMode: "选择",
      panMode: "平移",
      zoomGroupLabel: "缩放控制",
      zoomOut: "缩小画布",
      zoomReset: "重置缩放为 100%",
      zoomIn: "放大画布",
      fitView: "适配视口",
      fitLabel: "适配",
    }),
    voice: Object.freeze({
      pickerLabel: "多音色与语种选择",
      localeFilterLabel: "按语种筛选音色",
      allLocales: "全部语种",
      emptyVoices: "当前筛选下暂无可用音色",
      preview: "试听",
      stopPreview: "停止",
      previewing: "试听中",
      selected: "当前使用",
      sampleLabel: "示例台词",
      callBarLabel: "实时语音通话控制",
      muteMic: "静音",
      unmuteMic: "取消静音",
      muteSpeaker: "关闭扬声器",
      unmuteSpeaker: "开启扬声器",
      rateLabel: "语速",
      endCall: "挂断",
    }),
  }),
  "en-US": Object.freeze({
    common: Object.freeze({
      close: "Close",
      cancel: "Cancel",
      confirm: "Confirm",
      reset: "Reset",
      details: "Details",
      collapse: "Collapse",
      all: "All",
    }),
    locale: Object.freeze({
      switcherLabel: "Language selector",
      zhCN: "简体中文",
      enUS: "English",
      jaJP: "日本語",
      arSA: "العربية",
    }),
    presence: Object.freeze({
      idle: "Idle",
      connecting: "Connecting",
      listening: "Listening",
      thinking: "Thinking",
      speaking: "Speaking",
      disconnected: "Disconnected",
    }),
    taskLifecycle: Object.freeze({
      ready: "Ready",
      queued: "Queued",
      running: "Running",
      succeeded: "Succeeded",
      failed: "Failed",
      unknown: "Unknown",
      manual: "Manual review",
      interrupted: "Interrupted",
    }),
    canvas: Object.freeze({
      toolbarLabel: "Canvas viewport controls",
      modeGroupLabel: "Interaction mode",
      selectMode: "Select",
      panMode: "Pan",
      zoomGroupLabel: "Zoom controls",
      zoomOut: "Zoom out",
      zoomReset: "Reset zoom to 100%",
      zoomIn: "Zoom in",
      fitView: "Fit viewport",
      fitLabel: "Fit",
    }),
    voice: Object.freeze({
      pickerLabel: "Voice and language selector",
      localeFilterLabel: "Filter voices by language",
      allLocales: "All languages",
      emptyVoices: "No voices match the current language filter",
      preview: "Preview",
      stopPreview: "Stop",
      previewing: "Previewing",
      selected: "Active",
      sampleLabel: "Sample",
      callBarLabel: "Live voice call controls",
      muteMic: "Mute mic",
      unmuteMic: "Unmute mic",
      muteSpeaker: "Mute speaker",
      unmuteSpeaker: "Unmute speaker",
      rateLabel: "Rate",
      endCall: "End call",
    }),
  }),
  "ja-JP": Object.freeze({
    common: Object.freeze({
      close: "閉じる",
      cancel: "キャンセル",
      confirm: "確認",
      reset: "リセット",
      details: "詳細",
      collapse: "折りたたむ",
      all: "すべて",
    }),
    locale: Object.freeze({
      switcherLabel: "表示言語の切り替え",
      zhCN: "简体中文",
      enUS: "English",
      jaJP: "日本語",
      arSA: "العربية",
    }),
    presence: Object.freeze({
      idle: "待機中",
      connecting: "接続中",
      listening: "聞き取り中",
      thinking: "思考中",
      speaking: "応答中",
      disconnected: "切断済み",
    }),
    taskLifecycle: Object.freeze({
      ready: "準備完了",
      queued: "待機キュー",
      running: "実行中",
      succeeded: "完了",
      failed: "失敗",
      unknown: "状態不明",
      manual: "手動確認待ち",
      interrupted: "中断",
    }),
    canvas: Object.freeze({
      toolbarLabel: "キャンバス操作バー",
      modeGroupLabel: "操作モード",
      selectMode: "選択",
      panMode: "移動",
      zoomGroupLabel: "拡大・縮小",
      zoomOut: "縮小",
      zoomReset: "100% にリセット",
      zoomIn: "拡大",
      fitView: "全体表示",
      fitLabel: "全体",
    }),
    voice: Object.freeze({
      pickerLabel: "音声・多言語ボイス選択",
      localeFilterLabel: "言語でボイスを絞り込む",
      allLocales: "すべての言語",
      emptyVoices: "該当するボイスがありません",
      preview: "試聴",
      stopPreview: "停止",
      previewing: "再生中",
      selected: "選択中",
      sampleLabel: "サンプル",
      callBarLabel: "音声通話コントロール",
      muteMic: "マイク消音",
      unmuteMic: "マイク有効化",
      muteSpeaker: "スピーカー消音",
      unmuteSpeaker: "スピーカー有効化",
      rateLabel: "話速",
      endCall: "通話終了",
    }),
  }),
  "ar-SA": Object.freeze({
    common: Object.freeze({
      close: "إغلاق",
      cancel: "إلغاء",
      confirm: "تأكيد",
      reset: "إعادة ضبط",
      details: "التفاصيل",
      collapse: "طي",
      all: "الكل",
    }),
    locale: Object.freeze({
      switcherLabel: "تبديل اللغة",
      zhCN: "简体中文",
      enUS: "English",
      jaJP: "日本語",
      arSA: "العربية",
    }),
    presence: Object.freeze({
      idle: "خامل",
      connecting: "جارٍ الاتصال",
      listening: "يستمع",
      thinking: "يفكر",
      speaking: "يتحدث",
      disconnected: "غير متصل",
    }),
    taskLifecycle: Object.freeze({
      ready: "جاهز",
      queued: "في الانتظار",
      running: "قيد التشغيل",
      succeeded: "مكتمل",
      failed: "فشل",
      unknown: "حالة غير معروفة",
      manual: "بانتظار المراجعة",
      interrupted: "متوقف",
    }),
    canvas: Object.freeze({
      toolbarLabel: "أدوات مساحة الرسم",
      modeGroupLabel: "وضع التفاعل",
      selectMode: "تحديد",
      panMode: "تحريك",
      zoomGroupLabel: "التحكم بالتكبير",
      zoomOut: "تصغير",
      zoomReset: "إعادة التكبير إلى 100%",
      zoomIn: "تكبير",
      fitView: "ملاءمة العرض",
      fitLabel: "ملاءمة",
    }),
    voice: Object.freeze({
      pickerLabel: "اختيار الصوت واللغة",
      localeFilterLabel: "تصفية الأصوات حسب اللغة",
      allLocales: "كل اللغات",
      emptyVoices: "لا توجد أصوات متاحة لهذه اللغة",
      preview: "معاينة",
      stopPreview: "إيقاف",
      previewing: "قيد المعاينة",
      selected: "نشط",
      sampleLabel: "نص تجريبي",
      callBarLabel: "عناصر التحكم بالمكالمة",
      muteMic: "كتم الميكروفون",
      unmuteMic: "تشغيل الميكروفون",
      muteSpeaker: "كتم السماعة",
      unmuteSpeaker: "تشغيل السماعة",
      rateLabel: "السرعة",
      endCall: "إنهاء",
    }),
  }),
});

export function normalizeLocale(input) {
  if (typeof input !== "string") return DEFAULT_LOCALE;
  const raw = input.trim();
  if (!raw) return DEFAULT_LOCALE;
  if (Object.hasOwn(UI_MESSAGES, raw)) return raw;
  const lower = raw.toLowerCase();
  if (lower.startsWith("zh")) return "zh-CN";
  if (lower.startsWith("en")) return "en-US";
  if (lower.startsWith("ja")) return "ja-JP";
  if (lower.startsWith("ar")) return "ar-SA";
  return DEFAULT_LOCALE;
}

export function getLocaleDirection(locale) {
  const code = normalizeLocale(locale);
  const entry = SUPPORTED_LOCALES.find((item) => item.code === code);
  return entry?.dir === "rtl" ? "rtl" : "ltr";
}

function readMessagePath(bundle, key) {
  if (!bundle || typeof bundle !== "object") return undefined;
  const parts = String(key).split(".");
  let cursor = bundle;
  for (const part of parts) {
    if (!cursor || typeof cursor !== "object" || !Object.hasOwn(cursor, part)) {
      return undefined;
    }
    cursor = cursor[part];
  }
  return typeof cursor === "string" ? cursor : undefined;
}

export function getUiMessages(locale = DEFAULT_LOCALE, overrides) {
  const code = normalizeLocale(locale);
  const base = UI_MESSAGES[code] ?? UI_MESSAGES[DEFAULT_LOCALE];
  if (!overrides || typeof overrides !== "object") return base;

  const merged = {};
  for (const section of Object.keys(base)) {
    const customSection = overrides[section];
    merged[section] =
      customSection && typeof customSection === "object"
        ? { ...base[section], ...customSection }
        : { ...base[section] };
  }
  return merged;
}

export function t(locale = DEFAULT_LOCALE, key, params, overrides) {
  const code = normalizeLocale(locale);
  let template =
    readMessagePath(overrides, key) ??
    readMessagePath(UI_MESSAGES[code], key) ??
    readMessagePath(UI_MESSAGES[DEFAULT_LOCALE], key) ??
    String(key);

  if (params && typeof params === "object") {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      template = template.replaceAll(`{${paramKey}}`, String(paramValue));
    }
  }
  return template;
}
