<script setup lang="ts">
import {
  UiBadge,
  UiAlert,
  UiButton,
  UiSkeleton,
  UiSeparator,
  UiProgress,
  UiAvatar,
  UiEmptyState,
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
      :code="`<UiAvatar name=&quot;林晓&quot; :src=&quot;avatarUrl&quot; />\n<UiEmptyState title=&quot;没有匹配结果&quot; description=&quot;试试清除筛选&quot;>\n  <UiButton @click=&quot;reset&quot;>清除筛选</UiButton>\n</UiEmptyState>`"
    >
      <div class="ui-actions">
        <UiAvatar name="林晓" size="sm" />
        <UiAvatar name="林晓" />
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
  </div>
</template>
