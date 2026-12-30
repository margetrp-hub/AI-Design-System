import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("micro-interactions CSS layer ships in core.css with reduced-motion guards", () => {
  const src = read("packages/styles/src/micro-interactions.css");
  const core = read("packages/styles/core.css");
  for (const cls of [
    ".ui-shake",
    ".ui-success-check-ring",
    ".ui-success-check-mark",
    ".ui-sidebar-icon",
    ".ui-sidebar-tooltip",
    ".ui-flip-move",
    ".ui-sortable-item[data-dragging=\"true\"]",
    ".ui-theme-toggle",
    ".ui-context-menu",
    ".ui-badge[data-pop=\"true\"]",
    ".ui-skeleton-content",
    ".ui-back-to-top",
    ".ui-reveal",
    ".ui-scroll-progress",
  ]) {
    assert.ok(src.includes(cls), `missing ${cls} in micro-interactions.css`);
    assert.ok(core.includes(cls), `missing ${cls} in generated core.css`);
  }
  assert.ok(src.includes("prefers-reduced-motion: reduce"));
  assert.ok(src.includes('data-ui-motion="none"'));
  for (const motion of ["swing", "rise", "twinkle", "bounce", "wiggle", "spin", "draw"]) {
    assert.ok(src.includes(`data-motion="${motion}"`), `missing icon motion ${motion}`);
  }
});

test("Vue + React export the daily micro-interaction components", () => {
  const vueCore = read("packages/ui/src/kinetic.ts");
  const reactCore = read("packages/react/src/kinetic-entry.ts");
  for (const name of [
    "UiSuccessCheck",
    "UiFlipGroup",
    "UiSortableList",
    "UiThemeToggle",
    "UiContextMenu",
    "UiBackToTop",
    "UiReveal",
    "UiScrollProgress",
  ]) {
    assert.ok(vueCore.includes(name), `Vue core missing ${name}`);
    assert.ok(reactCore.includes(name), `React core missing ${name}`);
  }
});

test("UiSidebarNav carries icon + iconMotion + collapsed on both frameworks", () => {
  const vue = read("packages/ui/src/shell/UiSidebarNav.vue");
  const react = read("packages/react/src/shell/shell.tsx");
  for (const src of [vue, react]) {
    assert.ok(src.includes("iconMotion"));
    assert.ok(src.includes("collapsed"));
    assert.ok(src.includes("ui-sidebar-icon"));
    assert.ok(src.includes("ui-sidebar-tooltip"));
  }
});

test("UiIcon semantic parts + liquid glass tokens ship in core.css", () => {
  const core = read("packages/styles/core.css");
  for (const cls of [".ui-icon-part-flip", ".ui-icon-part-draw", ".ui-icon-part-page",
    ".ui-icon-part-sparkle", ".ui-icon-part-gauge", ".ui-liquid-glass",
    "--ui-lg-filter", "--ui-lg-edge-light", "--ui-lg-inner-glow", "corner-shape: squircle",
    "prefers-reduced-transparency"]) {
    assert.ok(core.includes(cls), `missing ${cls}`);
  }
  assert.ok(read("packages/ui/src/kinetic.ts").includes("UiIcon"));
  assert.ok(read("packages/react/src/kinetic-entry.ts").includes("UiIcon"));
});

test("app shell standard件 export on both frameworks", () => {
  const vue = read("packages/ui/src/primitives.ts");
  const react = read("packages/react/src/primitives-entry.ts");
  for (const n of ["UiAppShell", "UiTopbar", "UiUserMenu", "UiInstanceSwitcher"]) {
    assert.ok(vue.includes(n), `Vue missing ${n}`);
    assert.ok(react.includes(n), `React missing ${n}`);
  }
  const core = read("packages/styles/core.css");
  for (const cls of [".ui-app-shell", ".ui-topbar", ".ui-topbar-secondary", ".ui-topbar-overflow", ".ui-page-command-bar", ".ui-user-menu-popover", ".ui-instance-switcher-trigger", ".ui-skip-link"]) {
    assert.ok(core.includes(cls), `missing ${cls}`);
  }
  assert.ok(core.includes('[data-block="responsive"]'), "missing responsive block segmented rule");
  assert.ok(core.includes('[data-dense-legend="true"]'), "missing dense trend legend zero-CLS rule");
  const effectsCss = read("packages/styles/effects.css");
  assert.ok(
    effectsCss.includes('.ui-glow-border:before{') &&
      effectsCss.includes('background:var(--ui-glow-beam,conic-gradient(from var(--ui-glow-angle)'),
    "UiGlowBorder ::before must resolve var(--ui-glow-angle) directly so animation orbits",
  );
  // Regression guard: button/quiet-badge tokens must be theme-adaptive (no cold blue-white hardcodes)
  const coreBase = [
    read("packages/styles/src/primitives/tokens-and-surface.css"),
    read("packages/styles/src/primitives/buttons-and-fields.css"),
    read("packages/styles/src/primitives/navigation-and-menus.css"),
  ].join("\n");
  assert.ok(!coreBase.includes("#f4f7fce0"), "core-base.css must not hardcode cold #f4f7fce0 in --ui-btn-bg");
  assert.ok(!coreBase.includes("#f7fafed1"), "core-base.css must not hardcode cold #f7fafed1 in --ui-badge-quiet-bg");
  assert.ok(!coreBase.includes("#f1f5f9cc"), "core-base.css must not hardcode cold #f1f5f9cc in --ui-neutral-fill");
  assert.ok(coreBase.includes("var(--ui-surface)") && coreBase.includes(":not(.ui-back-to-top)"), "core-base.css must derive button tokens from --ui-surface and protect circular BackToTop");
  // Circular progress ring + relay motion on UiBackToTop
  assert.ok(read("packages/ui/src/motion/UiBackToTop.vue").includes('data-ui-shape="circle"'));
  assert.ok(read("packages/react/src/motion/micro.tsx").includes('data-ui-shape="circle"'));
  assert.ok(core.includes(".ui-back-to-top-progress") && core.includes("ui-back-to-top-halo"));
  // Plan A ceramic keycap buttons & bare-track segmented controls (v1.45.4)
  assert.ok(coreBase.includes("--ui-seg-border:1px solid var(--ui-btn-border)"), "core-base.css must define crisp ceramic --ui-seg-border");
  assert.ok(!coreBase.includes("var(--ui-st) 52%"), "core-base.css must not wash buttons with 52% gray --ui-soft gradient");
  const iosLang = read("packages/styles/languages/ios.css");
  assert.ok(iosLang.includes(".ui-table th{background:#0000}"), "languages/ios.css must keep table headers transparent (no muddy gray slab)");
  // Regression guard: neutral/solid language @scope rules must not paint opaque background over liquid UiSurface
  for (const lang of ["base", "material", "nexus", "brutal", "geist", "carbon"]) {
    const langSrc = read(`packages/styles/src/languages/${lang}.css`);
    assert.ok(
      langSrc.includes('.ui-surface:not([data-material="liquid"])'),
      `languages/${lang}.css @scope must exclude [data-material="liquid"] so liquid glass lens stays translucent`,
    );
  }
  // Folder Tabs: dual flanking blocks with concave inner fillets and asymmetric lead/trail transitions
  const navCss = read("packages/styles/src/primitives/navigation-and-menus.css");
  assert.ok(navCss.includes('.ui-tabs[data-variant="folder"]'), "navigation-and-menus.css must define UiTabs folder variant");
  assert.ok(navCss.includes("border-bottom-right-radius: var(--ui-folder-fillet)"), "left folder flank must carve outer concave corner via border-bottom-right-radius");
  assert.ok(navCss.includes("border-bottom-left-radius: var(--ui-folder-fillet)"), "right folder flank must carve outer concave corner via border-bottom-left-radius");
  assert.ok(navCss.includes("--ui-folder-left-dur") && navCss.includes("--ui-folder-right-dur"), "folder flanks must drive asymmetric lead/trail width transitions");
});
