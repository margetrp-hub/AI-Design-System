import { ref, watch } from "vue";
import {
  createFieldValidationFlow,
  normalizeForgivingInput,
  type FieldValidationState,
} from "@ai-design-system/effects";
import type { RowId } from "@ai-design-system/ui";
import { pushWorkshopUndo } from "../workshop-context";

export const demoName = ref("同源工作空间");
export const demoBio = ref("保持组件与令牌同步。");
export const demoScope = ref("private");
export const demoEnabled = ref(true);
export const demoChoice = ref("team");
export const demoProgress = ref(64);

export const demoFieldError = ref("");
export const demoNameStatus = ref<FieldValidationState["status"]>("idle");
export const demoSavedMessage = ref("");
export const demoFailNext = ref(false);

const nameFlow = createFieldValidationFlow((raw) => {
  const cleaned = normalizeForgivingInput(raw, "text");
  if (!cleaned) return "请输入工作空间名称";
  if (cleaned.length < 2) return "名称至少需要 2 个字符";
  return null;
});

function syncNameState(next: FieldValidationState) {
  demoNameStatus.value = next.status;
  demoFieldError.value = next.error ?? "";
}

watch(demoName, (val) => {
  syncNameState(nameFlow.onInput(val));
});

export function blurDemoName() {
  const normalized = normalizeForgivingInput(demoName.value, "text");
  if (normalized !== demoName.value) {
    demoName.value = normalized;
  }
  syncNameState(nameFlow.onBlur(demoName.value));
}

export const demoDialogOpen = ref(false);
export const demoDraft = ref("新的工作空间");
export const demoDraftSaved = ref("新的工作空间");
export const demoDiscard = ref(false);
export const demoOverlayResult = ref("");

export const demoComboError = ref(false);
export const demoSelectedRows = ref<RowId[]>([]);

export const demoOptions = [
  { value: "personal", label: "个人空间", description: "独立项目" },
  { value: "team", label: "团队空间", description: "共享协作" },
  { value: "archived", label: "归档空间", disabled: true },
];

export const demoMenus = [
  { id: "edit", label: "编辑名称", shortcut: "↵" },
  { id: "duplicate", label: "创建副本" },
  { id: "export", label: "导出数据", disabled: true },
  { id: "archive", label: "归档此空间", danger: true, separator: true },
];

const SETTINGS_KEY = "ai-design-system-demo-settings";

export function saveDemoSettings() {
  demoSavedMessage.value = "";
  const cleaned = normalizeForgivingInput(demoName.value, "text");
  if (cleaned !== demoName.value) {
    demoName.value = cleaned;
  }
  const checked = nameFlow.onSubmit(demoName.value);
  syncNameState(checked);
  if (checked.status === "invalid") {
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>('.ui-input[aria-invalid="true"]')
          ?.focus();
      });
    }
    return;
  }
  if (demoFailNext.value) {
    demoFailNext.value = false;
    demoSavedMessage.value = "保存失败，输入已保留，可再次保存。";
    return;
  }
  try {
    const prevRaw = localStorage.getItem(SETTINGS_KEY);
    const snapshot = {
      name: demoName.value,
      bio: demoBio.value,
      scope: demoScope.value,
      enabled: demoEnabled.value,
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(snapshot));
    demoSavedMessage.value = "已保存到本机演示设置。";
    pushWorkshopUndo({
      title: "已保存空间设置",
      tone: "success",
      rollback: () => {
        if (prevRaw) {
          localStorage.setItem(SETTINGS_KEY, prevRaw);
          try {
            const parsed = JSON.parse(prevRaw);
            if (typeof parsed.name === "string") demoName.value = parsed.name;
            if (typeof parsed.bio === "string") demoBio.value = parsed.bio;
            if (typeof parsed.scope === "string") demoScope.value = parsed.scope;
            if (typeof parsed.enabled === "boolean") demoEnabled.value = parsed.enabled;
          } catch {}
        } else {
          localStorage.removeItem(SETTINGS_KEY);
        }
        demoSavedMessage.value = "";
      },
    });
  } catch {
    demoSavedMessage.value = "本地存储不可用，输入已保留，可再次保存。";
  }
}

export function openDemoDialog() {
  demoDiscard.value = false;
  demoDialogOpen.value = true;
}

export function applyDemoDraft() {
  if (!demoDraft.value.trim()) return;
  const prev = demoDraftSaved.value;
  demoDraftSaved.value = demoDraft.value;
  demoDialogOpen.value = false;
  demoOverlayResult.value = "已应用名称：" + demoDraft.value;
  pushWorkshopUndo({
    title: `已重命名 · ${demoDraft.value}`,
    rollback: () => {
      demoDraftSaved.value = prev;
      demoDraft.value = prev;
      demoOverlayResult.value = "已恢复名称：" + prev;
    },
  });
}
