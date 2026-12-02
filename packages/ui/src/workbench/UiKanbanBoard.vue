<script setup lang="ts">
export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  assignee?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  wipLimit?: number;
  cards: ReadonlyArray<KanbanCard>;
}

const props = withDefaults(
  defineProps<{
    columns: ReadonlyArray<KanbanColumn>;
    label?: string;
  }>(),
  { label: "状态看板" },
);

const emit = defineEmits<{
  move: [payload: { cardId: string; fromColumnId: string; toColumnId: string }];
  selectCard: [cardId: string];
}>();

function moveCard(cardId: string, fromIdx: number, dir: -1 | 1) {
  const from = props.columns[fromIdx];
  const target = props.columns[fromIdx + dir];
  if (!from || !target) return;
  emit("move", { cardId, fromColumnId: from.id, toColumnId: target.id });
}
</script>

<template>
  <section class="ui-kanban" :aria-label="label">
    <div
      v-for="(col, colIdx) in columns"
      :key="col.id"
      class="ui-kanban-col"
      :data-over-wip="col.wipLimit !== undefined && col.cards.length > col.wipLimit ? 'true' : undefined"
    >
      <header class="ui-kanban-head">
        <span>{{ col.title }}</span>
        <span class="ui-badge" :data-tone="col.wipLimit !== undefined && col.cards.length > col.wipLimit ? 'warning' : 'neutral'">
          {{ col.wipLimit !== undefined ? `${col.cards.length}/${col.wipLimit}` : col.cards.length }}
        </span>
      </header>
      <div class="ui-kanban-cards">
        <article v-for="card in col.cards" :key="card.id" class="ui-kanban-card">
          <button
            type="button"
            class="ui-kanban-card-title"
            style="border: 0; background: transparent; padding: 0; text-align: left; color: inherit; cursor: pointer"
            @click="emit('selectCard', card.id)"
          >
            {{ card.title }}
          </button>
          <p v-if="card.description" class="ui-kanban-card-desc">{{ card.description }}</p>
          <div class="ui-kanban-card-actions">
            <div class="ui-actions">
              <span v-if="card.tag" class="ui-badge" :data-tone="card.tone || 'neutral'">{{ card.tag }}</span>
              <small v-if="card.assignee" style="color: var(--ui-muted)">{{ card.assignee }}</small>
            </div>
            <div class="ui-actions">
              <button
                v-if="colIdx > 0"
                type="button"
                class="ui-button"
                data-variant="ghost"
                data-size="sm"
                :aria-label="`将 ${card.title} 移至上一列`"
                @click="moveCard(card.id, colIdx, -1)"
              >
                ←
              </button>
              <button
                v-if="colIdx < columns.length - 1"
                type="button"
                class="ui-button"
                data-variant="ghost"
                data-size="sm"
                :aria-label="`将 ${card.title} 移至下一列`"
                @click="moveCard(card.id, colIdx, 1)"
              >
                →
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
