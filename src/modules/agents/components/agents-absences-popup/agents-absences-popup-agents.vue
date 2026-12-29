<template>
  <!-- [Claude] The Agents tab: the agents the absences are written for; others are added by the select and ADD. -->
  <div class="agents-absences-popup-agents">
    <!-- [Claude] The popup's tabs, above the tab's content. -->
    <slot name="title" />
    <div class="agents-absences-popup-agents__add">
      <wt-single-select
        v-model="agentToAdd"
        :search-method="AgentAbsenceAPI.getLookup"
        :placeholder="t('agentsAbsencesPopup.agentName')"
        option-label="name"
      />
      <wt-button
        :disabled="!agentToAdd"
        @click="addAgent"
      >
        {{ t('reusable.add') }}
      </wt-button>
    </div>

    <wt-table
      :headers="headers"
      :data="agents"
      :selectable="false"
    >
      <template #name="{ item }">
        <div class="agents-absences-popup-agents__agent">
          <wt-avatar
            :username="item.name"
            :size="ComponentSize.SM"
          />
          <span>{{ item.name }}</span>
        </div>
      </template>
      <template #actions="{ index }">
        <wt-icon-action
          :action="IconAction.DELETE"
          @click="agents.splice(index, 1)"
        />
      </template>
    </wt-table>
  </div>
</template>

<script setup lang="ts">
import { AgentAbsenceAPI } from '@webitel/api-services/api';
import type { WfmLookupEntity } from '@webitel/api-services/gen/models';
import { ComponentSize, IconAction } from '@webitel/ui-sdk/enums';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

/** [Claude] The list lives in the popup: it stays when the tabs switch. */
const agents = defineModel<WfmLookupEntity[]>({
	required: true,
});

const { t } = useI18n();

const headers = computed(() => [
	{
		value: 'name',
		text: t('objects.agent.agent', 2),
	},
]);

/** [Claude] The select's choice until ADD. */
const agentToAdd = ref<WfmLookupEntity | null>(null);

/** [Claude] Each agent once: an agent already in the list is not added again. */
const addAgent = () => {
	const agent = agentToAdd.value;
	if (!agent) return;
	const isChosen = agents.value.some(({ id }) => id === agent.id);
	if (!isChosen) agents.value.push(agent);
	agentToAdd.value = null;
};
</script>

<style scoped>
.agents-absences-popup-agents {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.agents-absences-popup-agents__add,
.agents-absences-popup-agents__agent {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.agents-absences-popup-agents__add > :first-child {
  flex: 1;
  min-width: 0;
}
</style>
