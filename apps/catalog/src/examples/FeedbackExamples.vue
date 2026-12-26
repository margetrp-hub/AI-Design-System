<script setup lang="ts">
import { ref } from "vue";
import {
  UiBadge,
  UiAlert,
  UiButton,
  UiSkeleton,
  UiSlider,
  UiSeparator,
  UiProgress,
  UiAvatar,
  UiEmptyState,
  UiNotificationCenter,
  UiUptimeCard,
  UiStatusIsland,
  UiDynamicIsland,
  UiPaymentSeal,
  UiHeartbeatMatrix,
  UiNotificationBell,
  type DynamicIslandStatus,
  type PaymentSealStatus,
  useToast,
} from "@ai-design-system/ui";
import { ArrowRight } from "@lucide/vue";
import DemoCard from "../DemoCard.vue";
import { catalogCounts } from "../catalog-meta";
import { pushWorkshopUndo } from "../workshop-context";
import { demoComboError, demoProgress } from "./demo-state";

const emit = defineEmits<{ navigate: [view: string] }>();
const toast = useToast();
const badgeTones = [
  "neutral",
  "accent",
  "success",
  "warning",
  "danger",
] as const;
const notifications = ref([
  { id: "n1", title: "精选四态已上线", body: "4 主风格 · 6 点缀色 · 3 字体", time: "2 分钟前", unread: true },
  { id: "n2", title: "清单校验通过", body: `${catalogCounts.total} 导出完整对齐`, time: "18 分钟前", unread: true },
  { id: "n3", title: "静态分包优化", body: "按需异步索引", time: "1 小时前", unread: false },
]);
const archivedRecords = ref(0);
const islandStatus = ref<"idle" | "running" | "success" | "error">("running");
const dynamicIslandState = ref<DynamicIslandStatus>("progress");
const sealState = ref<PaymentSealStatus>("sealed");
const bellCount = ref(3);
const uptimeStepped = ref(true);

function archiveOptimistically() {
  const prev = archivedRecords.value;
  archivedRecords.value += 1;
  pushWorkshopUndo({
    title: `已归档记录 #${archivedRecords.value}`,
    rollback: () => {
      archivedRecords.value = prev;
    },
  });
}

function markAllNotificationsRead() {
  const prev = notifications.value.map((n) => ({ ...n }));
  notifications.value = notifications.value.map((n) => ({ ...n, unread: false }));
  pushWorkshopUndo({
    title: "已全部标为已读",
    rollback: () => {
      notifications.value = prev;
    },
  });
}
function markNotificationRead(id: string) {
  notifications.value = notifications.value.map((n) =>
    n.id === id ? { ...n, unread: false } : n,
  );
}
</script>

<template>
  <div class="demo-grid">
    <DemoCard
      title="徽标与页内提示"
      names="UiBadge · UiAlert"
      :code="`<UiBadge tone=&quot;success&quot;>已完成</UiBadge>\n<UiAlert title=&quot;保存未完成&quot; tone=&quot;danger&quot; live>\n  <template #action><UiButton @click=&quot;retry&quot;>重试</UiButton></template>\n</UiAlert>`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiBadge v-for="(tone, i) in badgeTones" :key="tone" :tone="tone">
            {{ ["未评估", "进行中", "已完成", "待确认", "未成功"][i] }}
          </UiBadge>
        </div>
        <UiAlert title="关键状态常驻可见" />
        <UiAlert
          :title="demoComboError ? '同步未完成' : '同步完成'"
          :tone="demoComboError ? 'danger' : 'success'"
        >
          <template #action>
            <UiButton @click="demoComboError = !demoComboError">
              {{ demoComboError ? "重试演示" : "查看失败态" }}
            </UiButton>
          </template>
        </UiAlert>
      </div>
    </DemoCard>
    <DemoCard
      title="轻量通知与 ⌘ Z 撤销"
      names="UiToastProvider · useToast"
      :code="`<UiToastProvider><App /></UiToastProvider>\n\nconst { notify } = useToast()\nnotify({ title: '已归档', action: { label: '撤销', onClick: undo } })`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiButton
            @click="
              toast.notify({
                title: '成功通知示例',
                tone: 'success',
              })
            "
          >
            成功通知
          </UiButton>
          <UiButton
            @click="
              toast.notify({
                title: '失败通知示例',
                tone: 'danger',
              })
            "
          >
            失败通知
          </UiButton>
          <UiButton variant="secondary" @click="archiveOptimistically">
            乐观归档 ({{ archivedRecords }})
          </UiButton>
          <UiButton variant="ghost" @click="toast.clear()">清除通知</UiButton>
        </div>
      </div>
    </DemoCard>
    <DemoCard
      title="骨架与进度"
      names="UiSkeleton · UiProgress"
      :code="`<UiSkeleton :lines=&quot;3&quot; avatar />\n<UiProgress label=&quot;上传&quot; :value=&quot;completed&quot; :max=&quot;total&quot; />\n<UiProgress label=&quot;处理中&quot; />`"
    >
      <div class="form-stack">
        <UiSkeleton avatar />
        <UiSeparator />
        <UiProgress label="可调节的进度示例" :value="demoProgress" />
        <UiSlider
          :model-value="[demoProgress]"
          label="演示进度"
          :min="0"
          :max="100"
          unit="%"
          @update:model-value="demoProgress = $event[0] ?? 0"
        />
        <UiProgress label="未知总量示例" />
        <UiProgress label="零总量示例" :value="0" :max="0" />
      </div>
    </DemoCard>
    <DemoCard
      title="头像与空状态"
      names="UiAvatar · UiEmptyState"
      :code="`<UiAvatar name=&quot;OHLAO&quot; fallback=&quot;OHLAO&quot; />\n<UiEmptyState title=&quot;暂无记录&quot;>\n  <UiButton @click=&quot;reset&quot;>清除筛选</UiButton>\n</UiEmptyState>`"
    >
      <div class="ui-actions">
        <UiAvatar name="OHLAO" fallback="OH" size="sm" />
        <UiAvatar name="OHLAO" fallback="OL" />
        <UiAvatar name="TY" size="lg" />
      </div>
      <UiEmptyState title="暂无记录">
        <UiButton @click="emit('navigate', 'data')">
          打开数据表 <ArrowRight />
        </UiButton>
      </UiEmptyState>
    </DemoCard>
    <DemoCard
      title="通知中心"
      names="UiNotificationCenter"
      :code="`<UiNotificationCenter :items=&quot;items&quot; @mark-all-read=&quot;markAll&quot; @select=&quot;openItem&quot; />`"
    >
      <UiNotificationCenter
        title="工作区动态"
        :items="notifications"
        @mark-all-read="markAllNotificationsRead"
        @select="markNotificationRead"
      />
    </DemoCard>
    <DemoCard
      title="可用性切片与状态岛"
      names="UiUptimeCard · UiStatusIsland"
      :code="`<UiUptimeCard service=&quot;Model Gateway&quot; :uptime-percent=&quot;99.94&quot; :slices=&quot;slices&quot; />\n<UiStatusIsland title=&quot;同步资产包&quot; status=&quot;running&quot; />`"
    >
      <div class="form-stack">
        <UiUptimeCard
          service="Gateway Core API"
          :uptime-percent="99.94"
          status="up"
          :variant="uptimeStepped ? 'stepped' : 'flat'"
          :slices="[
            { date: '11-28', status: 'up', note: '正常' },
            { date: '11-29', status: 'up', note: '正常' },
            { date: '11-30', status: 'degraded', note: '+180ms' },
            { date: '12-01', status: 'down', note: '路由切换' },
            { date: '12-02', status: 'up', note: '正常' },
            { date: '12-03', status: 'up', note: '正常' },
          ]"
        />
        <div class="ui-actions">
          <UiButton size="sm" variant="secondary" @click="uptimeStepped = !uptimeStepped">
            {{ uptimeStepped ? "切换等高条" : "切换阶梯条" }}
          </UiButton>
        </div>
        <UiStatusIsland
          title="后台任务状态岛"
          :status="islandStatus"
          summary="5 个 .tgz 已就绪"
          default-expanded
        >
          <template #actions>
            <UiButton size="sm" @click="islandStatus = 'success'">完成</UiButton>
            <UiButton size="sm" variant="secondary" @click="islandStatus = 'running'">运行</UiButton>
          </template>
        </UiStatusIsland>
      </div>
    </DemoCard>
    <DemoCard
      title="灵动岛与消息铃铛"
      names="UiDynamicIsland · UiNotificationBell"
      :recommended-designs="['ios', 'glass', 'material']"
      :code="`<UiDynamicIsland status=&quot;progress&quot; title=&quot;同步镜像包&quot; :progress=&quot;76&quot; />\n<UiNotificationBell :count=&quot;count&quot; @click=&quot;count = 0&quot; />`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiDynamicIsland
            :status="dynamicIslandState"
            title="边缘构建"
            subtitle="华东节点"
            :progress="76"
          >
            <template #detail>6 个工作区包校验中。</template>
            <template #actions>
              <UiButton size="sm" @click="dynamicIslandState = 'success'">完成</UiButton>
              <UiButton size="sm" variant="secondary" @click="dynamicIslandState = 'live'">实时</UiButton>
            </template>
          </UiDynamicIsland>
          <UiNotificationBell :count="bellCount" label="工作区消息提醒" @click="bellCount++" />
        </div>
        <div class="ui-actions">
          <UiButton size="sm" variant="secondary" @click="dynamicIslandState = 'progress'">进度态</UiButton>
          <UiButton size="sm" variant="secondary" @click="dynamicIslandState = 'error'">异常态</UiButton>
          <UiButton size="sm" variant="secondary" @click="bellCount++">+1</UiButton>
          <UiButton size="sm" variant="secondary" @click="bellCount = 0">清零</UiButton>
        </div>
      </div>
    </DemoCard>
    <DemoCard
      title="签章卡与心跳矩阵"
      names="UiPaymentSeal · UiHeartbeatMatrix"
      :recommended-designs="['nexus', 'carbon', 'base']"
      :code="`<UiPaymentSeal :status=&quot;seal&quot; amount=&quot;1,280.00&quot; reference-id=&quot;PAY-2026-0842&quot; />\n<UiHeartbeatMatrix :items=&quot;nodes&quot; />`"
    >
      <div class="form-stack">
        <UiPaymentSeal
          :status="sealState"
          amount="1,280.00"
          title="结算凭证签章"
          subtitle="自动对账"
          reference-id="PAY-2026-0842"
        >
          <template #actions>
            <UiButton size="sm" @click="sealState = 'sealed'">落印</UiButton>
            <UiButton size="sm" variant="secondary" @click="sealState = 'processing'">签名中</UiButton>
            <UiButton size="sm" variant="secondary" @click="sealState = 'failed'">异常</UiButton>
          </template>
        </UiPaymentSeal>
        <UiHeartbeatMatrix
          title="节点心跳"
          :items="[
            { id: 'sg', label: '新加坡', status: 'ok', latencyMs: 38, detail: '38ms' },
            { id: 'jp', label: '东京', status: 'ok', latencyMs: 52, detail: 'P95 稳定' },
            { id: 'eu', label: '法兰克福', status: 'warn', latencyMs: 184, detail: '抖动' },
            { id: 'us', label: '美西备线', status: 'error', latencyMs: 420, detail: '降级' },
          ]"
        />
      </div>
    </DemoCard>
  </div>
</template>
