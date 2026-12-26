/* Layer 3C: Kinetic Cards & Micro-Motion Primitives */
export { default as UiRollingNumber } from "./kinetic/UiRollingNumber.vue";
export { default as UiCraftCard } from "./kinetic/UiCraftCard.vue";
export { default as UiMetricBentoCard } from "./kinetic/UiMetricBentoCard.vue";
export type { MetricBentoPoint } from "./kinetic/UiMetricBentoCard.vue";
export { default as UiStackedDeckCard } from "./kinetic/UiStackedDeckCard.vue";
export type { StackedDeckItem } from "./kinetic/UiStackedDeckCard.vue";
export { default as UiActionTriageCard } from "./kinetic/UiActionTriageCard.vue";

export { default as UiSuccessCheck } from "./motion/UiSuccessCheck.vue";
export type { SuccessCheckTone } from "./motion/UiSuccessCheck.vue";
export { default as UiFlipGroup } from "./motion/UiFlipGroup.vue";
export type { FlipGroupItem } from "./motion/UiFlipGroup.vue";
export { default as UiSortableList } from "./motion/UiSortableList.vue";
export type { SortableItem } from "./motion/UiSortableList.vue";
export { default as UiThemeToggle } from "./motion/UiThemeToggle.vue";
export type { UiThemeMode } from "./motion/UiThemeToggle.vue";
export { default as UiContextMenu } from "./motion/UiContextMenu.vue";
export type { ContextMenuItem } from "./motion/UiContextMenu.vue";
export { default as UiBackToTop } from "./motion/UiBackToTop.vue";
export { default as UiReveal } from "./motion/UiReveal.vue";
export { default as UiScrollProgress } from "./motion/UiScrollProgress.vue";
export { default as UiIcon } from "./motion/UiIcon.vue";
export type { UiIconName } from "./motion/UiIcon.vue";
export {
  default as UiSharedElement,
  startSharedTransition,
} from "./motion/UiSharedElement.vue";
export { default as UiPullToRefresh } from "./motion/UiPullToRefresh.vue";
export { default as UiSwipeAction } from "./motion/UiSwipeAction.vue";
export { default as UiBottomSheet } from "./motion/UiBottomSheet.vue";
export { default as UiDeltaBadge } from "./motion/UiDeltaBadge.vue";
export type { DeltaDirection, DeltaTone } from "./motion/UiDeltaBadge.vue";
export { default as UiSearchField } from "./motion/UiSearchField.vue";
export { default as UiCoachMark } from "./motion/UiCoachMark.vue";
export type { CoachMarkStep } from "./motion/UiCoachMark.vue";
