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

function defaultUndoShortcut(): string {
  if (
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "")
  ) {
    return "⌘Z";
  }
  return "Ctrl+Z";
}

export function resolveToastAction(options: ToastOptions): ToastAction | undefined {
  if (typeof options.undo === "function") {
    return {
      label: options.undoLabel || "撤销",
      onClick: options.undo,
      shortcut: defaultUndoShortcut(),
    };
  }
  if (options.undo && typeof options.undo === "object") {
    return {
      ...options.undo,
      shortcut:
        options.undo.shortcut !== undefined
          ? options.undo.shortcut
          : defaultUndoShortcut(),
    };
  }
  if (typeof options.onUndo === "function") {
    return {
      label: options.undoLabel || "撤销",
      onClick: options.onUndo,
      shortcut: defaultUndoShortcut(),
    };
  }
  return options.action;
}

export const toastKey: InjectionKey<ToastApi> = Symbol("wiki-ui-toast");

export function useToast(): ToastApi {
  const toast = inject(toastKey);
  if (!toast) throw new Error("useToast must be used inside UiToastProvider");
  return toast;
}
