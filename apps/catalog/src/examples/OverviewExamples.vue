<script setup lang="ts">
import { computed, inject, ref, type Ref } from "vue";
import {
  UiPanel,
  UiInput,
  UiCombobox,
  UiSelect,
  UiSwitch,
  UiCheckbox,
  UiSlider,
  UiSeparator,
  UiButton,
  UiBadge,
  UiAvatar,
  UiProgress,
  UiTabs,
  UiTable,
  useToast,
  type DesignStyle,
  type ThemePackName,
} from "@ai-design-system/ui";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MoreHorizontal,
  Search,
  Sparkles,
} from "@lucide/vue";
import { catalogCounts } from "../catalog-meta";
import {
  CORE_30_COMPONENTS,
  CORE_COMPONENT_PILLARS,
  curatedFlagshipThemes,
  groups,
  navigationTiers,
  type CoreComponentPillar,
} from "../library";
import CatalogSearchPanel from "./CatalogSearchPanel.vue";
import {
  demoName,
  demoScope,
  demoEnabled,
  demoFieldError,
  demoSavedMessage,
  demoProgress,
  demoOptions,
  saveDemoSettings,
} from "./demo-state";

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string }];
}>();

const toast = useToast();
const activePack = inject<Ref<string>>("activeThemePack", ref(""));
const activeDesign = inject<Ref<DesignStyle>>("activeVisualLanguage", ref("base"));
const activeMode = inject<Ref<"light" | "dark">>("activeThemeMode", ref("light"));
const applyThemePack = inject<((packId: ThemePackName) => void) | undefined>(
  "applyThemePack",
  undefined,
);
const openCommandPalette = inject<(() => void) | undefined>(
  "openCommandPalette",
  undefined,
);

const activePillar = ref<"all" | CoreComponentPillar>("all");
const selection = ref("team");
const segment = ref("month");
const holdResult = ref("");
const deLang = ref(false);
const autoSync = ref(true);
const matrixThreshold = ref([68]);
const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
const totalCount = catalogCounts.total;

const filteredCoreComponents = computed(() =>
  activePillar.value === "all"
    ? CORE_30_COMPONENTS
    : CORE_30_COMPONENTS.filter((item) => item.pillar === activePillar.value),
);

const pillarLabels: Record<CoreComponentPillar, string> = {
  inputs: "输入与触发",
  choices: "选择与校验",
  navigation: "导航与外壳",
  overlays: "浮层与通知",
  data: "数据与状态",
};

function isFlagshipActive(id: ThemePackName, design: DesignStyle, mode: "light" | "dark"): boolean {
  if (activePack.value) return activePack.value === id;
  if (id === "frost-gold") {
    return activeDesign.value === "glass" && activeMode.value === "dark";
  }
  return activeDesign.value === design;
}

function selectFlagship(id: ThemePackName) {
  applyThemePack?.(id);
}

const matrixRows = [
  { module: "Button / Switch", spec: "胶囊 · 阻尼反馈", state: "双端对齐", ratio: "100%" },
  { module: "Input / Select", spec: "1px 描边 · 焦点环", state: "实时同步", ratio: "100%" },
  { module: "DataTable / Tabs", spec: "等宽数值 · 弹性轨", state: "零溢出", ratio: "98%" },
];

const directoryTiers = computed(() =>
  navigationTiers.map((tier) => ({
    ...tier,
    items: tier.hubs
      .filter((h) => h.primaryId !== "overview")
      .map((hub) => {
        const subGroups = hub.ids
          .map((id) => groups.find((g) => g.id === id))
          .filter(Boolean);
        const totalDemos = subGroups.reduce((acc, g) => acc + (g?.count ?? 0), 0);
        const subtitle =
          subGroups.length > 1
            ? subGroups.map((g) => g!.label).join(" · ")
            : subGroups[0]?.short || subGroups[0]?.description || "";
        return {
          id: hub.id,
          primaryId: hub.primaryId,
          label: hub.label,
          subtitle,
          count: totalDemos,
          subCount: subGroups.length,
        };
      }),
  })),
);
</script>

<template>
  <div class="overview-exhibition">
    <!-- 1. Hero + 4 Flagship Live Theme Experience Cards -->
    <section class="overview-hero-showcase" aria-label="设计系统导览与旗舰主风格">
      <div class="overview-hero-lead">
        <div class="overview-hero-copy">
          <span class="overview-kicker">OHLAO CRAFT UI · DESIGN SYSTEM EXHIBITION</span>
          <h2>先定风格秩序，再取主力组件。</h2>
          <p>
            顶栏收敛为唯一全局外观入口，默认精选 <strong>4 套高辨识度主风格</strong> 与
            <strong>Core 30 日常主力基础件</strong>，3 秒完成整站换肤与核心控件选型；进阶定制再按需进入组合器解锁全部 12 套主题切片。
          </p>
          <div class="ui-actions overview-hero-actions">
            <UiButton variant="primary" @click="emit('navigate', 'compose')">
              进入主题组合器 <ArrowRight :size="15" />
            </UiButton>
            <UiButton variant="secondary" @click="emit('navigate', 'cases')">
              浏览 12 套整页样板
            </UiButton>
            <UiButton
              v-if="openCommandPalette"
              variant="ghost"
              @click="openCommandPalette"
            >
              <Search :size="14" /> 全局检索组件
            </UiButton>
          </div>
        </div>
        <dl class="overview-telemetry" aria-label="系统核心规模">
          <div>
            <dt>主题体系规模</dt>
            <dd>4<span>/ 12 套</span></dd>
          </div>
          <div>
            <dt>日常主力基础件</dt>
            <dd>30<span>Core 必用</span></dd>
          </div>
          <div>
            <dt>双端生产导出</dt>
            <dd>{{ totalCount }}<span>{{ vueCount }}V · {{ reactCount }}R</span></dd>
          </div>
        </dl>
      </div>

      <div class="overview-flagship-header">
        <div class="overview-flagship-title">
          <Sparkles :size="14" aria-hidden="true" />
          <span>4 套旗舰主风格 · 点击卡片实时切换整座工坊外观</span>
        </div>
        <a
          href="#compose"
          class="overview-inline-link"
          @click.exact.prevent="emit('navigate', 'compose')"
        >
          探索全部 12 套风格与 14 种骨架 <ArrowUpRight :size="13" />
        </a>
      </div>

      <div class="overview-flagship-grid" role="group" aria-label="精选旗舰主风格体验卡">
        <button
          v-for="pack in curatedFlagshipThemes"
          :key="pack.id"
          type="button"
          class="flagship-theme-card"
          :data-pack="pack.id"
          :data-active="isFlagshipActive(pack.id, pack.design, pack.mode) ? 'true' : undefined"
          :aria-pressed="isFlagshipActive(pack.id, pack.design, pack.mode)"
          @click="selectFlagship(pack.id)"
        >
          <div
            class="flagship-specimen"
            :data-pack="pack.id"
            aria-hidden="true"
          >
            <div class="flagship-specimen-chrome">
              <span class="flagship-specimen-dots">
                <i :style="{ background: pack.swatches[1] }" />
                <i :style="{ background: pack.swatches[3] }" />
              </span>
              <span class="flagship-specimen-meta">{{ pack.specimenMeta }}</span>
            </div>
            <div class="flagship-specimen-body">
              <span class="flagship-specimen-glyph">{{ pack.specimenGlyph }}</span>
              <div class="flagship-specimen-Mock">
                <span class="flagship-specimen-line" />
                <span class="flagship-specimen-line is-short" />
                <span
                  class="flagship-specimen-cta"
                  :style="{ background: pack.swatches[1] }"
                />
              </div>
            </div>
          </div>
          <div class="flagship-card-meta">
            <div class="flagship-card-head">
              <strong>{{ pack.label }}</strong>
              <span class="flagship-state-pill">
                <Check
                  v-if="isFlagshipActive(pack.id, pack.design, pack.mode)"
                  :size="11"
                  aria-hidden="true"
                />
                {{ isFlagshipActive(pack.id, pack.design, pack.mode) ? "当前风格" : "一键体验" }}
              </span>
            </div>
            <p>{{ pack.craftNote }}</p>
          </div>
        </button>
      </div>
    </section>

    <!-- 2. Core 30 Daily Workhorse Components Quick Directory -->
    <section class="overview-core30-section" aria-label="Core 30 日常主力组件精选速览">
      <div class="overview-section-head">
        <div>
          <h2>Core 30 · 日常主力组件精选速览</h2>
          <p>覆盖 90% 常规后台、表单、工作台与门户场景的第一优先级基础件，点击直达交互演示卡。</p>
        </div>
        <div class="core30-pillars" role="group" aria-label="按职责筛选主力组件">
          <button
            v-for="pillar in CORE_COMPONENT_PILLARS"
            :key="pillar.id"
            type="button"
            class="core30-pillar-btn"
            :data-active="activePillar === pillar.id ? 'true' : undefined"
            :aria-pressed="activePillar === pillar.id"
            @click="activePillar = pillar.id"
          >
            {{ pillar.label }}
          </button>
        </div>
      </div>

      <div class="core30-grid">
        <a
          v-for="comp in filteredCoreComponents"
          :key="comp.name"
          :href="`#${comp.view}?demo=${encodeURIComponent(comp.name)}`"
          class="core30-card"
          @click.exact.prevent="emit('navigate', { view: comp.view, component: comp.name })"
        >
          <div class="core30-card-top">
            <code>{{ comp.name }}</code>
            <span class="core30-tag">{{ pillarLabels[comp.pillar] }}</span>
          </div>
          <p>{{ comp.summary }}</p>
        </a>
      </div>
    </section>

    <!-- 3. Live Theme-Reactive Controls & Data Stage -->
    <section class="overview-live-section" aria-label="核心交互实时联动">
      <div class="overview-section-head">
        <div>
          <h2>实时联动工作台 · 所见即所得验证</h2>
          <p>在上方切换任意旗舰主风格或使用顶栏外观选择器，下方表单、指标与表格同步响应令牌变化。</p>
        </div>
      </div>

      <div class="overview-grid">
        <UiPanel
          title="交互控件预览"
          description="输入、选择、滑块与开关随主题令牌实时联动。"
        >
          <div class="form-stack">
            <div class="profile-row">
              <UiAvatar name="OHLAO" fallback="OHLAO" size="sm" color="blue" />
              <div>
                <strong>OHLao Design Studio</strong>
                <p class="muted small">共享设计令牌与跨端组件工作区</p>
              </div>
              <UiBadge tone="success">已对齐</UiBadge>
            </div>
            <UiInput v-model="demoName" label="工作空间名称" :error="demoFieldError" />
            <div class="two-fields">
              <UiCombobox
                v-model="selection"
                label="空间类型"
                :options="demoOptions"
              />
              <UiSelect
                v-model="demoScope"
                label="访问范围"
                :options="[
                  { value: 'private', label: '仅成员' },
                  { value: 'public', label: '公开可见' },
                ]"
              />
            </div>
            <UiSlider
              v-model="matrixThreshold"
              label="采样精度阈值"
              :min="0"
              :max="100"
              unit="%"
            />
            <div class="overview-toggle-row">
              <UiSwitch v-model="demoEnabled" label="启用活动提醒" />
              <UiCheckbox v-model="autoSync" label="同步主题令牌" />
            </div>
            <UiSeparator />
            <div class="ui-actions">
              <UiButton variant="primary" @click="saveDemoSettings">
                保存设置 <ArrowRight />
              </UiButton>
              <UiButton variant="secondary" @click="emit('navigate', 'forms')">查看表单</UiButton>
              <UiButton variant="ghost" @click="emit('navigate', 'compose')">组合器</UiButton>
            </div>
            <p v-if="demoSavedMessage" class="demo-result" role="status">
              {{ demoSavedMessage }}
            </p>
          </div>
        </UiPanel>

        <UiPanel
          title="组件与数据联动"
          description="指标、徽标、页签与数据表统一响应主题切换。"
        >
          <div class="metric-row" style="margin-top: 0">
            <span class="metric-number">{{ vueCount }}<span>个 Vue 组件</span></span>
            <div class="overview-badges">
              <UiBadge>React {{ reactCount }} 同步</UiBadge>
              <UiBadge>AA 对比度</UiBadge>
            </div>
          </div>
          <UiTabs
            v-model="segment"
            label="用量时段"
            variant="segment"
            :items="[
              { value: 'week', label: '本周' },
              { value: 'month', label: '本月' },
              { value: 'year', label: '本年' },
            ]"
          >
            <template #default="{ value }">
              <div class="overview-mini-flat">
                <div class="overview-mini-card-head">
                  <span class="muted small">
                    {{ value === "week" ? "本周" : value === "month" ? "本月" : "本年" }}令牌采纳率
                  </span>
                  <div class="ui-actions">
                    <UiButton
                      size="sm"
                      variant="ghost"
                      @click="
                        toast.notify({
                          title: '主题状态已同步',
                          description: '当前令牌已应用至浮层与卡片。',
                          tone: 'success',
                        })
                      "
                    >
                      触发通知
                    </UiButton>
                    <UiButton size="sm" variant="ghost" @click="emit('navigate', 'overlays')">
                      弹层 <ArrowUpRight />
                    </UiButton>
                  </div>
                </div>
                <UiProgress label="令牌覆盖率" :value="value === 'week' ? 48 : value === 'month' ? demoProgress : 88" />
              </div>
            </template>
          </UiTabs>
          <UiSeparator />
          <UiTable caption="主题控件状态矩阵" class="overview-mini-table">
            <template #head>
              <tr>
                <th scope="col">控件簇</th>
                <th scope="col">造型特征</th>
                <th scope="col">状态</th>
                <th scope="col">覆盖率</th>
              </tr>
            </template>
            <tr v-for="row in matrixRows" :key="row.module">
              <td><strong>{{ row.module }}</strong></td>
              <td class="muted">{{ row.spec }}</td>
              <td><UiBadge>{{ row.state }}</UiBadge></td>
              <td class="overview-num-cell">{{ row.ratio }}</td>
            </tr>
          </UiTable>
        </UiPanel>

        <UiPanel
          style="grid-column: 1 / -1"
          title="同心圆角与防误触微交互"
          description="统一图标档位、自动内圆角推导（--ui-inner-radius）、多语言长文案自适应折行与长按防误触。"
        >
          <div class="two-fields" style="align-items: start; gap: 22px">
            <div class="ui-media-list">
              <div class="ui-media-row">
                <span class="ui-color-icon" data-size="lg" aria-hidden="true">
                  <ArrowRight />
                </span>
                <div class="ui-media-copy">
                  <strong>共享几何与同心圆角</strong>
                  <small>内圆角由外圆角减去内边距自动推导，行内图标对齐首行文字视觉中线。</small>
                </div>
              </div>
              <div class="ui-media-row">
                <span class="ui-color-icon" data-size="lg" aria-hidden="true">
                  <MoreHorizontal />
                </span>
                <div class="ui-media-copy">
                  <strong>多语言扩展与长按确认</strong>
                  <small>长译文按钮自适应换行零截断；高危操作支持按住 1200ms 才触发提交。</small>
                </div>
              </div>
            </div>
            <div class="form-stack">
              <div class="ui-actions">
                <UiButton
                  variant="secondary"
                  size="sm"
                  @click="deLang = !deLang"
                >
                  {{ deLang ? "切换中文标签" : "切换德语长译文" }}
                </UiButton>
                <UiButton
                  variant="danger"
                  :hold-duration="1200"
                  @hold-confirm="holdResult = '已完成长按确认重置。'"
                >
                  按住 1.2 秒清空草稿
                </UiButton>
              </div>
              <div class="ui-actions">
                <UiButton
                  variant="primary"
                  @click="holdResult = deLang ? 'Herunterladen und lokale Einstellungen synchronisieren' : '已同步当前设计变量'"
                >
                  {{ deLang ? "Herunterladen und lokale Einstellungen synchronisieren" : "邀请成员协同" }}
                </UiButton>
              </div>
              <p v-if="holdResult" class="demo-result" role="status">
                {{ holdResult }}
              </p>
            </div>
          </div>
        </UiPanel>

        <CatalogSearchPanel @navigate="emit('navigate', $event)" />
      </div>
    </section>

    <!-- 4. Clean 3-Tier Workshop Channel Directory -->
    <section class="overview-directory-section" aria-label="三层频道架构索引">
      <div class="overview-section-head">
        <div>
          <h2>三层频道架构 · 按场景渐进深入</h2>
          <p>侧栏精简为 9 个高辨识度主入口；专项 AI 与光学着色器实验室按需展开，不干扰日常核心研发。</p>
        </div>
      </div>
      <div class="overview-tier-columns">
        <div
          v-for="tier in directoryTiers"
          :key="tier.id"
          class="overview-tier-card"
        >
          <div class="overview-tier-head">
            <h3>{{ tier.label }}</h3>
            <span>{{ tier.items.length }} 组入口</span>
          </div>
          <div class="overview-tier-links">
            <a
              v-for="item in tier.items"
              :key="item.id"
              :href="'#' + item.primaryId"
              class="overview-tier-link"
              @click.exact.prevent="emit('navigate', item.primaryId)"
            >
              <div>
                <strong>{{ item.label }}</strong>
                <small>{{ item.subtitle }}</small>
              </div>
              <span class="overview-tier-count">
                <template v-if="item.count">{{ item.count }}</template>
                <ArrowUpRight :size="13" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
