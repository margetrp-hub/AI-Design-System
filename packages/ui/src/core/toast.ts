import { inject, type InjectionKey } from "vue";

export interface ToastAction {
  label: string;
  onClick: () => void;
  shortcut?: string;
}

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  duration?: number;
  action?: ToastAction;
  onUndo?: () => void;
  undo?: (() => void) | ToastAction;
  undoLabel?: string;
  showProgress?: boolean;
}

export interface ToastApi {
  notify: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  clear: () => void;
  undoLast?: () => boolean;
}

export function resolveToastAction(options: ToastOptions): ToastAction | undefined {
  if (typeof options.undo === "function") {
    return { label: options.undoLabel || "撤销", onClick: options.undo };
  }
  if (options.undo && typeof options.undo === "object") {
    return options.undo;
  }
  if (typeof options.onUndo === "function") {
    return { label: options.undoLabel || "撤销", onClick: options.onUndo };
  }
  return options.action;
}

export const toastKey: InjectionKey<ToastApi> = Symbol("wiki-ui-toast");

export function useToast(): ToastApi {
  const toast = inject(toastKey);
  if (!toast) throw new Error("useToast must be used inside UiToastProvider");
  return toast;
}
