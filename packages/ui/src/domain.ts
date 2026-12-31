/* Layer 3A: Vertical Domain Blocks — workbench, MaaS, platform, governance, billing, ops, media & marketing */
export { default as UiCtaBand } from "./primitives/UiCtaBand.vue";
export { default as UiSiteFooter } from "./primitives/UiSiteFooter.vue";
export type { FooterLink, FooterColumn } from "./primitives/UiSiteFooter.vue";
export { default as UiFoldedNote } from "./primitives/UiFoldedNote.vue";

export { default as UiFilterBar } from "./forms/UiFilterBar.vue";
export type { ActiveFilterChip } from "./forms/UiFilterBar.vue";
export { default as UiDateRangePicker } from "./forms/UiDateRangePicker.vue";
export type { DateRangePreset } from "./forms/UiDateRangePicker.vue";
export { default as UiKeyValueEditor } from "./forms/UiKeyValueEditor.vue";
export type { KeyValueEntry } from "./forms/UiKeyValueEditor.vue";

export { default as UiStatCard } from "./data/UiStatCard.vue";
export { default as UiChartCard } from "./data/UiChartCard.vue";
export type { ChartLegendItem } from "./data/UiChartCard.vue";
export { default as UiBulkActionBar } from "./data/UiBulkActionBar.vue";
export { default as UiQrCode } from "./data/UiQrCode.vue";

export { default as UiTreeView } from "./workbench/UiTreeView.vue";
export type { TreeNode } from "./workbench/UiTreeView.vue";
export { default as UiKanbanBoard } from "./workbench/UiKanbanBoard.vue";
export type { KanbanCard, KanbanColumn } from "./workbench/UiKanbanBoard.vue";
export { default as UiScheduleTimeline } from "./workbench/UiScheduleTimeline.vue";
export type { ScheduleLane, ScheduleEvent } from "./workbench/UiScheduleTimeline.vue";
export { default as UiDiffViewer } from "./workbench/UiDiffViewer.vue";
export { default as UiStepper } from "./workbench/UiStepper.vue";
export type { StepperItem } from "./workbench/UiStepper.vue";
export { default as UiAvatarStack } from "./workbench/UiAvatarStack.vue";
export type { AvatarStackItem } from "./workbench/UiAvatarStack.vue";
export { default as UiToolbar } from "./workbench/UiToolbar.vue";
export { default as UiSplitInspector } from "./workbench/UiSplitInspector.vue";
export { default as UiCalendarMonth } from "./workbench/UiCalendarMonth.vue";
export type { CalendarDayMark, CalendarLegendItem, CalendarMarkTone } from "./workbench/UiCalendarMonth.vue";
export { default as UiPropertySheet } from "./workbench/UiPropertySheet.vue";
export type { PropertyField } from "./workbench/UiPropertySheet.vue";
export { default as UiSectionNav } from "./workbench/UiSectionNav.vue";
export type { SectionNavItem } from "./workbench/UiSectionNav.vue";
export { default as UiWorkspaceTabs } from "./workbench/UiWorkspaceTabs.vue";
export type { WorkspaceTabItem } from "./workbench/UiWorkspaceTabs.vue";
export { default as UiWorkspaceCustomizer } from "./workbench/UiWorkspaceCustomizer.vue";
export type { WorkspaceSection } from "./workbench/UiWorkspaceCustomizer.vue";
export { default as UiExpandableCard } from "./workbench/UiExpandableCard.vue";
export { default as UiDotMatrixNumber } from "./workbench/UiDotMatrixNumber.vue";

export { default as UiModelSelector } from "./maas/UiModelSelector.vue";
export type { ModelOption } from "./maas/UiModelSelector.vue";
export { default as UiPricingMatrix } from "./maas/UiPricingMatrix.vue";
export type { PricingRow } from "./maas/UiPricingMatrix.vue";
export { default as UiSecretField } from "./maas/UiSecretField.vue";
export { default as UiEndpointCard } from "./maas/UiEndpointCard.vue";
export { default as UiRoutingRuleCard } from "./maas/UiRoutingRuleCard.vue";
export type { RoutingTarget } from "./maas/UiRoutingRuleCard.vue";
export { default as UiQuotaGauge } from "./maas/UiQuotaGauge.vue";
export { default as UiRateLimitBadge } from "./maas/UiRateLimitBadge.vue";
export { default as UiTokenBreakdown } from "./maas/UiTokenBreakdown.vue";
export { default as UiWebhookLogRow } from "./maas/UiWebhookLogRow.vue";
export { default as UiProxyNodeCard } from "./maas/UiProxyNodeCard.vue";
export { default as UiProviderBadge } from "./maas/UiProviderBadge.vue";
export { default as UiCurlPreview } from "./maas/UiCurlPreview.vue";
export type { CodeSnippetTab } from "./maas/UiCurlPreview.vue";

export { default as UiUptimeCard } from "./ops/UiUptimeCard.vue";
export type { UptimeSlice } from "./ops/UiUptimeCard.vue";
export { default as UiStatusIsland } from "./ops/UiStatusIsland.vue";
export { default as UiTaskLifecycleBadge } from "./ops/UiTaskLifecycleBadge.vue";
export type { TaskLifecycleStatus } from "./ops/UiTaskLifecycleBadge.vue";
export { default as UiLogStreamPanel } from "./ops/UiLogStreamPanel.vue";
export type { LogStreamLine } from "./ops/UiLogStreamPanel.vue";
export { default as UiMetricSparkCard } from "./ops/UiMetricSparkCard.vue";
export { default as UiPipelineStageBar } from "./ops/UiPipelineStageBar.vue";
export type { PipelineStage } from "./ops/UiPipelineStageBar.vue";
export { default as UiBatchProgressCard } from "./ops/UiBatchProgressCard.vue";
export { default as UiReleasePipelineCard } from "./ops/UiReleasePipelineCard.vue";
export type {
  ReleasePipelineStepStatus,
  ReleasePipelineStatus,
  ReleasePipelineStep,
  ReleasePipelineMetric,
} from "./ops/UiReleasePipelineCard.vue";
export { default as UiDiagnosticBuckets } from "./ops/UiDiagnosticBuckets.vue";
export type { DiagnosticBucket } from "./ops/UiDiagnosticBuckets.vue";
export { default as UiHeartbeatDot } from "./ops/UiHeartbeatDot.vue";
export { default as UiIncidentBanner } from "./ops/UiIncidentBanner.vue";
export { default as UiCronPreview } from "./ops/UiCronPreview.vue";
export { default as UiQuotaAlertStrip } from "./ops/UiQuotaAlertStrip.vue";
export { default as UiHealthCheckList } from "./ops/UiHealthCheckList.vue";
export type { HealthCheckItem } from "./ops/UiHealthCheckList.vue";
export { default as UiHeartbeatMatrix } from "./ops/UiHeartbeatMatrix.vue";
export type { HeartbeatMatrixItem } from "./ops/UiHeartbeatMatrix.vue";

export { default as UiEntityBanner } from "./platform/UiEntityBanner.vue";
export type { EntityFact } from "./platform/UiEntityBanner.vue";
export { default as UiTelemetryTile } from "./platform/UiTelemetryTile.vue";
export { default as UiChecklistCard } from "./platform/UiChecklistCard.vue";
export type { ChecklistEntry } from "./platform/UiChecklistCard.vue";
export { default as UiRuleAlertBanner } from "./platform/UiRuleAlertBanner.vue";
export { default as UiDataLineagePath } from "./platform/UiDataLineagePath.vue";
export type { LineageNode } from "./platform/UiDataLineagePath.vue";
export { default as UiSchemaFieldRow } from "./platform/UiSchemaFieldRow.vue";
export { default as UiResourceSlotTile } from "./platform/UiResourceSlotTile.vue";
export { default as UiScreenKpiHero } from "./platform/UiScreenKpiHero.vue";
export { default as UiScreenTickerList } from "./platform/UiScreenTickerList.vue";
export type { TickerItem } from "./platform/UiScreenTickerList.vue";
export { default as UiEdgeDeviceCard } from "./platform/UiEdgeDeviceCard.vue";
export { default as UiAuditStamp } from "./platform/UiAuditStamp.vue";
export { default as UiMilestoneTrack } from "./platform/UiMilestoneTrack.vue";
export type { MilestoneNode } from "./platform/UiMilestoneTrack.vue";

export { default as UiPermissionMatrix } from "./governance/UiPermissionMatrix.vue";
export type { PermissionResourceRow } from "./governance/UiPermissionMatrix.vue";
export { default as UiAccountMenu } from "./governance/UiAccountMenu.vue";
export type { AccountAction } from "./governance/UiAccountMenu.vue";
export { default as UiTenantSwitcher } from "./governance/UiTenantSwitcher.vue";
export type { TenantOption } from "./governance/UiTenantSwitcher.vue";
export { default as UiSessionDeviceRow } from "./governance/UiSessionDeviceRow.vue";
export { default as UiShareInvitePanel } from "./governance/UiShareInvitePanel.vue";
export { default as UiRoleBadge } from "./governance/UiRoleBadge.vue";
export { default as UiAuditDiffRow } from "./governance/UiAuditDiffRow.vue";
export { default as UiDangerZoneCard } from "./governance/UiDangerZoneCard.vue";
export { default as UiTwoFactorSetup } from "./governance/UiTwoFactorSetup.vue";
export { default as UiAccessPolicyRow } from "./governance/UiAccessPolicyRow.vue";
export { default as UiMemberListRow } from "./governance/UiMemberListRow.vue";
export { default as UiConsentBanner } from "./governance/UiConsentBanner.vue";

export { default as UiReconcileDiff } from "./billing/UiReconcileDiff.vue";
export { default as UiInvoiceSummary } from "./billing/UiInvoiceSummary.vue";
export type { InvoiceLine } from "./billing/UiInvoiceSummary.vue";
export { default as UiBalanceCard } from "./billing/UiBalanceCard.vue";
export { default as UiLedgerRow } from "./billing/UiLedgerRow.vue";
export { default as UiCouponBatchCard } from "./billing/UiCouponBatchCard.vue";
export { default as UiPricingTierCard } from "./billing/UiPricingTierCard.vue";
export { default as UiPaymentMethodTile } from "./billing/UiPaymentMethodTile.vue";
export { default as UiCurrencyInput } from "./billing/UiCurrencyInput.vue";
export { default as UiCostAttributionBar } from "./billing/UiCostAttributionBar.vue";
export type { CostSlice } from "./billing/UiCostAttributionBar.vue";
export { default as UiOrderStatusTrack } from "./billing/UiOrderStatusTrack.vue";
export type { OrderStage } from "./billing/UiOrderStatusTrack.vue";
export { default as UiReceiptCard } from "./billing/UiReceiptCard.vue";
export { default as UiThresholdRuleRow } from "./billing/UiThresholdRuleRow.vue";

export { default as UiMediaGalleryGrid } from "./media/UiMediaGalleryGrid.vue";
export type { MediaGalleryItem } from "./media/UiMediaGalleryGrid.vue";
export { default as UiImageCompareSlider } from "./media/UiImageCompareSlider.vue";
export { default as UiDualCompare } from "./media/UiDualCompare.vue";
export { default as UiLightboxModal } from "./media/UiLightboxModal.vue";
export { default as UiVideoMarkerBar } from "./media/UiVideoMarkerBar.vue";
export type { VideoMarker } from "./media/UiVideoMarkerBar.vue";
export { default as UiAspectRatioPicker } from "./media/UiAspectRatioPicker.vue";
export { default as UiColorSwatchPicker } from "./media/UiColorSwatchPicker.vue";
export type { SwatchOption } from "./media/UiColorSwatchPicker.vue";
export { default as UiInboxMessageRow } from "./media/UiInboxMessageRow.vue";
export { default as UiVerificationCodeCard } from "./media/UiVerificationCodeCard.vue";
export { default as UiAttachmentChip } from "./media/UiAttachmentChip.vue";
export { default as UiAssetMetaDrawer } from "./media/UiAssetMetaDrawer.vue";
export type { AssetMetaItem } from "./media/UiAssetMetaDrawer.vue";
export { default as UiRichCardPreview } from "./media/UiRichCardPreview.vue";
export { default as UiFormatConverterBar } from "./media/UiFormatConverterBar.vue";
export { default as UiCanvasToolbar } from "./media/UiCanvasToolbar.vue";
export { default as UiCarousel } from "./media/UiCarousel.vue";
export type { UiCarouselSlide } from "./media/UiCarousel.vue";

export { default as UiExpandableSearch } from "./shell/UiExpandableSearch.vue";
export { default as UiFocusCards } from "./shell/UiFocusCards.vue";
export type { FocusCardItem } from "./shell/UiFocusCards.vue";
export { default as UiMobileSheet } from "./shell/UiMobileSheet.vue";
export { default as UiNotificationCenter } from "./shell/UiNotificationCenter.vue";
export type { NotificationEntry } from "./shell/UiNotificationCenter.vue";
export { default as UiBentoGrid } from "./shell/UiBentoGrid.vue";
export type { BentoTile } from "./shell/UiBentoGrid.vue";
export { default as UiFeatureCompareTable } from "./shell/UiFeatureCompareTable.vue";
export type { FeatureCompareRow } from "./shell/UiFeatureCompareTable.vue";
export { default as UiTestimonialCard } from "./shell/UiTestimonialCard.vue";
export { default as UiFaqAccordion } from "./shell/UiFaqAccordion.vue";
export type { FaqItem } from "./shell/UiFaqAccordion.vue";
export { default as UiChangelogList } from "./shell/UiChangelogList.vue";
export type { ChangelogEntry } from "./shell/UiChangelogList.vue";
export { default as UiErrorPage } from "./shell/UiErrorPage.vue";
export { default as UiShortcutHelpDialog } from "./shell/UiShortcutHelpDialog.vue";
export type { ShortcutBinding } from "./shell/UiShortcutHelpDialog.vue";
export { default as UiWizardShell } from "./shell/UiWizardShell.vue";
export type { WizardStep } from "./shell/UiWizardShell.vue";
export { default as UiAutonomySwitch } from "./shell/UiAutonomySwitch.vue";
export { default as UiRuntimeStatusPill } from "./shell/UiRuntimeStatusPill.vue";
export type {
  RuntimeStatusMetric,
  RuntimeStatusState,
} from "./shell/UiRuntimeStatusPill.vue";
export { default as UiSidePanelOverview } from "./shell/UiSidePanelOverview.vue";
export type {
  SidePanelOverviewItem,
  SidePanelOverviewStat,
} from "./shell/UiSidePanelOverview.vue";
export { default as UiDirectionTabs } from "./shell/UiDirectionTabs.vue";
export type { DirectionTabItem } from "./shell/UiDirectionTabs.vue";
export { default as UiFamilyDrawer } from "./shell/UiFamilyDrawer.vue";
export type { FamilyDrawerViewMeta } from "./shell/UiFamilyDrawer.vue";
