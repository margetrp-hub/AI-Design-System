/* Layer 2A: Everyday Core Primitives — theme, forms, navigation, overlays, data tables & shell chrome */
export { default as UiTheme } from "./primitives/UiTheme.vue";
export { default as UiSurface } from "./primitives/UiSurface.vue";
export { default as UiButton } from "./primitives/UiButton.vue";
export { default as UiBadge } from "./primitives/UiBadge.vue";
export { default as UiPanel } from "./primitives/UiPanel.vue";
export { default as UiSeparator } from "./primitives/UiSeparator.vue";
export { default as UiAvatar } from "./primitives/UiAvatar.vue";
export { default as UiCopyButton } from "./primitives/UiCopyButton.vue";
export { default as UiMetadataList } from "./primitives/UiMetadataList.vue";
export type { MetadataItem } from "./primitives/UiMetadataList.vue";

export { default as UiField } from "./forms/UiField.vue";
export { default as UiInput } from "./forms/UiInput.vue";
export { default as UiTextarea } from "./forms/UiTextarea.vue";
export { default as UiNumberInput } from "./forms/UiNumberInput.vue";
export { default as UiSelect } from "./forms/UiSelect.vue";
export { default as UiCheckbox } from "./forms/UiCheckbox.vue";
export { default as UiRadioGroup } from "./forms/UiRadioGroup.vue";
export { default as UiSwitch } from "./forms/UiSwitch.vue";
export { default as UiSlider } from "./forms/UiSlider.vue";
export { default as UiPinInput } from "./forms/UiPinInput.vue";
export { default as UiTagsInput } from "./forms/UiTagsInput.vue";
export { default as UiCombobox } from "./forms/UiCombobox.vue";
export { default as UiFilePicker } from "./forms/UiFilePicker.vue";
export { default as UiSettingsSection } from "./forms/UiSettingsSection.vue";

export { default as UiTabs } from "./navigation/UiTabs.vue";
export { default as UiAccordion } from "./navigation/UiAccordion.vue";
export { default as UiBreadcrumbs } from "./navigation/UiBreadcrumbs.vue";
export { default as UiDropdownMenu } from "./navigation/UiDropdownMenu.vue";
export { default as UiCommand } from "./navigation/UiCommand.vue";
export { default as UiPagination } from "./navigation/UiPagination.vue";
export {
  default as UiBottomNav,
  BOTTOM_NAV_KINETIC_VARIANTS,
} from "./navigation/UiBottomNav.vue";
export type {
  BottomNavClassicVariant,
  BottomNavKineticVariant,
  BottomNavVariant,
  BottomNavVariantMeta,
  BottomNavItem,
  BottomNavSecondaryItem,
} from "./navigation/UiBottomNav.vue";

export { default as UiDialog } from "./overlay/UiDialog.vue";
export { default as UiDrawer } from "./overlay/UiDrawer.vue";
export type { DrawerPager } from "./overlay/UiDrawer.vue";
export { default as UiPopover } from "./overlay/UiPopover.vue";
export { default as UiPopconfirm } from "./overlay/UiPopconfirm.vue";
export { default as UiTooltip } from "./overlay/UiTooltip.vue";
export { default as UiToastProvider } from "./overlay/UiToastProvider.vue";

export { default as UiTable } from "./data/UiTable.vue";
export { default as UiDataTable } from "./data/UiDataTable.vue";
export { default as UiEmptyState } from "./data/UiEmptyState.vue";
export type { EmptyIllustration } from "./data/UiEmptyState.vue";
export { default as UiSkeleton } from "./data/UiSkeleton.vue";
export { default as UiProgress } from "./data/UiProgress.vue";
export { default as UiAlert } from "./data/UiAlert.vue";
export { default as UiAsyncState } from "./data/UiAsyncState.vue";

export { default as UiLayout } from "./layout/UiLayout.vue";
export { default as UiResizable } from "./layout/UiResizable.vue";
export { default as UiViewportFrame } from "./layout/UiViewportFrame.vue";

export { default as UiStackedTags } from "./advanced/UiStackedTags.vue";
export { default as UiViewSwitcher } from "./advanced/UiViewSwitcher.vue";
export type { ViewOption } from "./advanced/UiViewSwitcher.vue";
export { default as UiSearchCommandBar } from "./advanced/UiSearchCommandBar.vue";
export { default as UiMultiSelect } from "./advanced/UiMultiSelect.vue";
export { default as UiRangeSlider } from "./advanced/UiRangeSlider.vue";
export { default as UiTimePicker } from "./advanced/UiTimePicker.vue";
export { default as UiJsonEditorField } from "./advanced/UiJsonEditorField.vue";
export { default as UiSegmentedControl } from "./advanced/UiSegmentedControl.vue";
export type { UiSegmentedOption } from "./advanced/UiSegmentedControl.vue";
export { default as UiRatingInput } from "./advanced/UiRatingInput.vue";
export { default as UiInlineEditableText } from "./advanced/UiInlineEditableText.vue";
export { default as UiShortcutKey } from "./advanced/UiShortcutKey.vue";
export { default as UiHoverDetailCard } from "./advanced/UiHoverDetailCard.vue";

export { default as UiPageHeader } from "./shell/UiPageHeader.vue";
export { default as UiSidebarNav } from "./shell/UiSidebarNav.vue";
export type { SidebarNavItem, SidebarIconMotion, SidebarNavVariant } from "./shell/UiSidebarNav.vue";
export { default as UiDesktopShell } from "./shell/UiDesktopShell.vue";
export { default as UiPaneResizer } from "./shell/UiPaneResizer.vue";
export { default as UiAppearancePicker } from "./shell/UiAppearancePicker.vue";
export { default as UiLocaleSwitcher } from "./shell/UiLocaleSwitcher.vue";
export { default as UiAppShell } from "./shell/UiAppShell.vue";
export { default as UiTopbar } from "./shell/UiTopbar.vue";
export { default as UiUserMenu } from "./shell/UiUserMenu.vue";
export type { UserMenuItem } from "./shell/UiUserMenu.vue";
export { default as UiInstanceSwitcher } from "./shell/UiInstanceSwitcher.vue";
export type { InstanceOption } from "./shell/UiInstanceSwitcher.vue";
export {
  ALL_BUNDLES,
  ALL_FONTS,
  ALL_PALETTES,
  CURATED_THEME_PACK_IDS,
  DEFAULT_AMBIENT_MODES,
  DEFAULT_BUNDLES,
  DEFAULT_DECORATIONS,
  DEFAULT_DENSITIES,
  DEFAULT_DESIGNS,
  DEFAULT_FONTS,
  DEFAULT_FONT_SIZE_STOPS,
  DEFAULT_FONT_STOPS,
  DEFAULT_PALETTES,
  DEFAULT_SIDEBAR_VARIANTS,
  LEGACY_THEME_PACK_ALIASES,
  THEME_PACKS,
  THEME_PACK_LIST,
  applyAppearanceToRoot,
  pickAppearanceBundles,
  resolveAllowedThemePack,
  resolveThemePack,
  withThemeTransition,
} from "./shell/UiAppearancePicker.vue";
export type {
  AmbientBreath,
  AppearanceAmbientOption,
  AppearanceTab,
  AppearanceBundlePreview,
  AppearanceBundleOption,
  AppearanceDecorationOption,
  AppearanceDesignOption,
  AppearancePaletteOption,
  AppearanceFontOption,
  AppearanceDensityOption,
  AppearanceFontSizeStop,
  AppearanceRootState,
  AppearanceSidebarVariantOption,
  ApplyAppearanceOptions,
  SidebarVariant,
  ThemePackName,
  ThemePackOption,
} from "./shell/UiAppearancePicker.vue";

export {
  compositionChoices,
  coreDesignIds,
  coreDesignChoices,
  designRecipes,
  layoutGuides,
  parseDesignRecipe,
} from "./core/composition";
export type { DesignRecipe, LayoutPattern } from "./core/composition";
export { useToast } from "./core/toast";
export type { ToastOptions, ToastApi } from "./core/toast";
export { useUiLocale } from "./core/theme";
export type {
  UiOption,
  UiTab,
  UiMenuItem,
  UiAccordionItem,
  DataColumn,
  SortState,
  RowId,
} from "./core/types";
export type {
  Skin,
  Mode,
  Density,
  Theme,
  Palette,
  UiLocale,
  TextDirection,
  LocaleOption,
  PartialUiMessages,
} from "./core/theme";
export type {
  CategoryColor,
  DesignStyle,
  FontFamily,
  Material,
  Decoration,
  ButtonFeel,
  MotionPreset,
} from "@ai-design-system/tokens";
export { haptic, useHaptics } from "./core/haptics";
export type { HapticLevel } from "./core/haptics";
export { useTableColumns } from "./core/table-columns";
export type {
  TableColumnState,
  UseTableColumnsOptions,
  UseTableColumnsReturn,
  TableHeaderProps,
  TableResizeHandleProps,
} from "./core/table-columns";
