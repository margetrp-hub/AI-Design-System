<script setup lang="ts">
export interface PermissionResourceRow {
  resource: string;
  label: string;
  permissions: Record<string, boolean>;
}

defineProps<{
  roles: ReadonlyArray<string>;
  rows: ReadonlyArray<PermissionResourceRow>;
  editable?: boolean;
  label?: string;
}>();

const emit = defineEmits<{ toggle: [resource: string, role: string, granted: boolean] }>();
</script>

<template>
  <section class="ui-perm-matrix" :aria-label="label || '角色权限矩阵'">
    <table class="ui-perm-table">
      <thead>
        <tr>
          <th>资源域</th>
          <th v-for="role in roles" :key="role">{{ role }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.resource">
          <td><strong>{{ row.label }}</strong></td>
          <td v-for="role in roles" :key="role">
            <input
              type="checkbox"
              :checked="!!row.permissions[role]"
              :disabled="!editable"
              :aria-label="`${row.label} - ${role}`"
              @change="emit('toggle', row.resource, role, ($event.target as HTMLInputElement).checked)"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
