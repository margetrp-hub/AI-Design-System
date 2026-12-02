<script setup lang="ts">
import { ref, watch } from "vue";
import UiButton from "../primitives/UiButton.vue";
import UiCopyButton from "../primitives/UiCopyButton.vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    inviteLink?: string;
    defaultRole?: string;
    roleOptions?: ReadonlyArray<string>;
  }>(),
  {
    title: "邀请团队成员",
    defaultRole: "member",
    roleOptions: () => ["admin", "member", "viewer"],
  },
);

const emit = defineEmits<{ invite: [email: string, role: string] }>();
const email = ref("");
const role = ref(props.defaultRole);

watch(
  () => props.defaultRole,
  (val) => {
    role.value = val;
  },
);

function submit() {
  const clean = email.value.trim();
  if (!clean) return;
  emit("invite", clean, role.value);
  email.value = "";
}
</script>

<template>
  <section class="ui-share-invite" :aria-label="title">
    <strong>{{ title }}</strong>
    <form class="ui-actions" @submit.prevent="submit">
      <input
        v-model="email"
        type="email"
        class="ui-input"
        placeholder="name@example.com"
        aria-label="邀请邮箱"
      />
      <select v-model="role" class="ui-select" aria-label="默认角色">
        <option v-for="r in roleOptions" :key="r" :value="r">{{ r }}</option>
      </select>
      <UiButton type="submit" variant="primary" size="sm">发送邀请</UiButton>
    </form>
    <div v-if="inviteLink" class="ui-actions" style="justify-content: space-between">
      <code style="font-size: 12px; color: var(--ui-muted)">{{ inviteLink }}</code>
      <UiCopyButton :text="inviteLink" label="复制链接" />
    </div>
  </section>
</template>
