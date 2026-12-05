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
  useToast,
} from "@ai-design-system/ui";
import { ArrowRight } from "@lucide/vue";
import DemoCard from "../DemoCard.vue";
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
  { id: "n1", title: "UiAppearancePicker v1.6.1 已上线", body: "支持可视化主题卡片与连续字号滑块", time: "2 分钟前", unread: true },
  { id: "n2", title: "registry/manifest.json 校验通过", body: "433 个双端组件导出与声明完整对齐", time: "18 分钟前", unread: true },
  { id: "n3", title: "工坊静态资源分包优化", body: "首屏移除全量清单打包，改为按需索引", time: "1 小时前", unread: false },
]);
const islandStatus = ref<"idle" | "running" | "success" | "error">("running");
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
          :slices="[
            { date: '11-28', status: 'up', note: '100% 正常' },
            { date: '11-29', status: 'up', note: '100% 正常' },
            { date: '11-30', status: 'degraded', note: '华东节点延迟升高 180ms' },
            { date: '12-01', status: 'up', note: '100% 正常' },
            { date: '12-02', status: 'up', note: '100% 正常' },
            { date: '12-03', status: 'up', note: '100% 正常' },
          ]"
        />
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
  </div>
</template>
