export type HapticLevel = "light" | "medium" | "heavy" | "success" | "error";

const PATTERNS: Record<HapticLevel, number | number[]> = {
  light: 10,
  medium: 20,
  heavy: 40,
  success: [12, 60, 24],
  error: [40, 60, 40, 60, 40],
};

/**
 * Fire a short vibration pattern graded by level. Silently no-ops when
 * the Vibration API is unavailable (desktop, iOS Safari) or when the
 * user prefers reduced motion.
 */
export function haptic(level: HapticLevel = "light"): void {
  try {
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
      return;
    }
    if (
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    navigator.vibrate(PATTERNS[level]);
  } catch {
    // Vibration is best-effort feedback; never let it break the interaction.
  }
}

export function useHaptics() {
  return {
    haptic,
    light: () => haptic("light"),
    medium: () => haptic("medium"),
    heavy: () => haptic("heavy"),
    success: () => haptic("success"),
    error: () => haptic("error"),
  };
}
