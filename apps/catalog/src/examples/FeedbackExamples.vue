<script setup lang="ts">
import { ref } from "vue";
import {
  UiBadge,
  UiAlert,
  UiButton,
  UiSkeleton,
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
  { id: "n1", title: "UiAppearancePicker 精选四态已上线", body: "默认收敛 4 套旗舰主风格、6 颗点缀色与 3 套字体", time: "2 分钟前", unread: true },
  { id: "n2", title: "registry/manifest.json 校验通过", body: `${catalogCounts.total} 个双端组件导出与声明完整对齐`, time: "18 分钟前", unread: true },
  { id: "n3", title: "工坊静态资源分包优化", body: "首屏移除全量清单打包，改为按需索引", time: "1 小时前", unread: false },
]);
const islandStatus = ref<"idle" | "running" | "success" | "error">("running");
const dynamicIslandState = ref<DynamicIslandStatus>("progress");
const sealState = ref<PaymentSealStatus>("sealed");
const bellCount = ref(3);
const uptimeStepped = ref(true);
function markAllNotificationsRead() {
  notifications.value = notifications.value.map((n) => ({ ...n, unread: false }));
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
      title="状态与结果"
      names="UiBadge · UiAlert"
      :code="`<UiBadge tone=&quot;success&quot;>已完成</UiBadge>\n<UiAlert title=&quot;保存未完成&quot; tone=&quot;danger&quot; live>\n  <template #action><UiButton @click=&quot;retry&quot;>重试</UiButton></template>\n</UiAlert>`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiBadge v-for="(tone, i) in badgeTones" :key="tone" :tone="tone">
            {{ ["未评估", "进行中", "已完成", "待确认", "未成功"][i] }}
          </UiBadge>
        </div>
        <UiAlert
          title="保持关键结果可见"
          description="重要说明与恢复操作留在所属页面。"
        />
        <UiAlert
          :title="demoComboError ? '同步未完成（示例）' : '同步完成（示例）'"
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
      title="轻量通知"
      names="UiToastProvider · useToast"
      :code="`<UiToastProvider><App /></UiToastProvider>\n\nconst { notify } = useToast()\nnotify({title:'已保存',tone:'success'})`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiButton
            @click="
              toast.notify({
                title: '成功通知示例',
                description: '等待真实保存结果后再触发。',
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
                description: '实际错误还应保留在表单旁。',
                tone: 'danger',
              })
            "
          >
            失败通知
          </UiButton>
          <UiButton variant="ghost" @click="toast.clear()">清除通知</UiButton>
        </div>
        <p class="muted small">悬停或聚焦暂停消失，支持关闭与滑动。</p>
      </div>
    </DemoCard>
    <DemoCard
      title="加载与进度"
      names="UiSkeleton · UiProgress"
      :code="`<UiSkeleton :lines=&quot;3&quot; avatar />\n<UiProgress label=&quot;上传&quot; :value=&quot;completed&quot; :max=&quot;total&quot; />\n<UiProgress label=&quot;正在处理&quot; />`"
    >
      <div class="form-stack">
        <UiSkeleton avatar />
        <UiSeparator />
        <UiProgress label="可调节的进度示例" :value="demoProgress" />
        <label class="ui-field">
          演示进度
          <input
            v-model.number="demoProgress"
            type="range"
            min="0"
            max="100"
            aria-label="演示进度"
          />
        </label>
        <UiProgress label="未知总量示例" />
        <UiProgress label="零总量示例" :value="0" :max="0" />
      </div>
    </DemoCard>
    <DemoCard
      title="身份与空结果"
      names="UiAvatar · UiEmptyState"
      :code="`<UiAvatar name=&quot;OHLAO&quot; fallback=&quot;OHLAO&quot; :src=&quot;avatarUrl&quot; />\n<UiEmptyState title=&quot;没有匹配结果&quot; description=&quot;试试清除筛选&quot;>\n  <UiButton @click=&quot;reset&quot;>清除筛选</UiButton>\n</UiEmptyState>`"
    >
      <div class="ui-actions">
        <UiAvatar name="OHLAO" fallback="OHLAO" size="sm" />
        <UiAvatar name="OHLAO" fallback="OHLAO" />
        <UiAvatar name="TY" size="lg" />
        <span class="muted small">缺少图片时显示姓名缩写</span>
      </div>
      <UiEmptyState
        title="这里还没有记录"
        description="为空结果提供可达的下一步。"
      >
        <UiButton @click="emit('navigate', 'data')">
          试试数据表格 <ArrowRight />
        </UiButton>
      </UiEmptyState>
    </DemoCard>
    <DemoCard
      title="消息通知中心"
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
      title="服务可用性切片与动态状态岛"
      names="UiUptimeCard · UiStatusIsland"
      :code="`<UiUptimeCard service=&quot;Model Gateway&quot; :uptime-percent=&quot;99.94&quot; :slices=&quot;slices&quot; />\n<UiStatusIsland title=&quot;正在同步资产包&quot; status=&quot;running&quot; summary=&quot;5 个 .tgz 已就绪&quot; />`"
    >
      <div class="form-stack">
        <UiUptimeCard
          service="Gateway Core API"
          :uptime-percent="99.94"
          status="up"
          :variant="uptimeStepped ? 'stepped' : 'flat'"
          :slices="[
            { date: '11-28', status: 'up', note: '100% 正常' },
            { date: '11-29', status: 'up', note: '100% 正常' },
            { date: '11-30', status: 'degraded', note: '华东节点延迟升高 180ms' },
            { date: '12-01', status: 'down', note: '上游路由切换 4 分钟' },
            { date: '12-02', status: 'up', note: '100% 正常' },
            { date: '12-03', status: 'up', note: '100% 正常' },
          ]"
        />
        <UiButton size="sm" variant="ghost" @click="uptimeStepped = !uptimeStepped">
          {{ uptimeStepped ? "切换等高条 (flat)" : "切换高度阶梯 (stepped)" }}
        </UiButton>
        <UiStatusIsland
          title="后台任务状态岛"
          :status="islandStatus"
          summary="点击切片可查看单日故障详情；状态岛支持展开详情与快捷动作。"
          default-expanded
        >
          <template #actions>
            <UiButton size="sm" @click="islandStatus = 'success'">标记完成</UiButton>
            <UiButton size="sm" variant="ghost" @click="islandStatus = 'running'">恢复运行</UiButton>
          </template>
        </UiStatusIsland>
      </div>
    </DemoCard>
    <DemoCard
      title="多态灵动状态岛与消息铃铛"
      names="UiDynamicIsland · UiNotificationBell"
      :recommended-designs="['ios', 'glass', 'material']"
      :code="`<UiDynamicIsland status=&quot;progress&quot; title=&quot;同步镜像包&quot; :progress=&quot;76&quot; />\n<UiNotificationBell :count=&quot;count&quot; @click=&quot;count = 0&quot; />`"
    >
      <div class="form-stack">
        <div class="ui-actions">
          <UiDynamicIsland
            :status="dynamicIslandState"
            title="边缘构建与静态同步"
            subtitle="华东节点 · 队列畅通"
            :progress="76"
          >
            <template #detail>包含 6 个工作区包与单主题 CSS 切片校验。</template>
            <template #actions>
              <UiButton size="sm" @click="dynamicIslandState = 'success'">标记完成</UiButton>
              <UiButton size="sm" variant="ghost" @click="dynamicIslandState = 'live'">实时流态</UiButton>
            </template>
          </UiDynamicIsland>
          <UiNotificationBell :count="bellCount" label="工作区消息提醒" @click="bellCount++" />
        </div>
        <div class="ui-actions">
          <UiButton size="sm" variant="ghost" @click="dynamicIslandState = 'progress'">进度态</UiButton>
          <UiButton size="sm" variant="ghost" @click="dynamicIslandState = 'error'">异常态</UiButton>
          <UiButton size="sm" variant="ghost" @click="bellCount++">推送新提醒</UiButton>
          <UiButton size="sm" variant="ghost" @click="bellCount = 0">清零</UiButton>
        </div>
      </div>
    </DemoCard>
    <DemoCard
      title="核验印章卡与服务心跳矩阵"
      names="UiPaymentSeal · UiHeartbeatMatrix"
      :recommended-designs="['nexus', 'carbon', 'base']"
      :code="`<UiPaymentSeal :status=&quot;seal&quot; amount=&quot;1,280.00&quot; reference-id=&quot;PAY-2026-0842&quot; />\n<UiHeartbeatMatrix :items=&quot;nodes&quot; />`"
    >
      <div class="form-stack">
        <UiPaymentSeal
          :status="sealState"
          amount="1,280.00"
          title="结算凭证签章"
          subtitle="多通道自动对账与风控复核"
          reference-id="PAY-2026-0842"
        >
          <template #actions>
            <UiButton size="sm" @click="sealState = 'sealed'">落印通过</UiButton>
            <UiButton size="sm" variant="ghost" @click="sealState = 'processing'">签名中</UiButton>
            <UiButton size="sm" variant="ghost" @click="sealState = 'failed'">标记异常</UiButton>
          </template>
        </UiPaymentSeal>
        <UiHeartbeatMatrix
          title="边缘节点心跳"
          :items="[
            { id: 'sg', label: '新加坡主力', status: 'ok', latencyMs: 38, detail: '最近采样 38ms' },
            { id: 'jp', label: '东京网关', status: 'ok', latencyMs: 52, detail: 'P95 稳定' },
            { id: 'eu', label: '法兰克福', status: 'warn', latencyMs: 184, detail: '跨洲抖动' },
            { id: 'us', label: '美西备线', status: 'error', latencyMs: 420, detail: '超时降级路由中' },
          ]"
        />
      </div>
    </DemoCard>
  </div>
</template>
