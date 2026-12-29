<template>
  <!-- [Claude] Figma Add absence (9431-49212): absences of several types for several agents, saved here. Shared by the Agents page (US_02.05) and a schedule page (US_05.17). -->
  <!-- [Claude] The page mounts it with `v-if` on each opening: the form starts over without resetting it here. -->
  <wt-popup
    :size="ComponentSize.MD"
    class="agents-absences-popup"
    @close="emit('close')"
  >
    <template #title>
      {{ t('agentsAbsencesPopup.title') }}
    </template>

    <template #main>
      <!-- [Claude] One place for the current tab; each tab puts the tabs where it needs them (Absences: beside its add icon). -->
      <component
        :is="tabComponents[currentTab.value]"
        v-model="form[currentTab.value]"
      >
        <template #title>
          <wt-tabs
            :current="currentTab"
            :tabs="tabs"
            @change="currentTab = $event"
          />
        </template>
      </component>
    </template>

    <template #actions>
      <wt-button
        :disabled="!canSave"
        :loading="isSaving"
        @click="save"
      >
        {{ t('reusable.save') }}
      </wt-button>
      <wt-button
        :color="ButtonColor.SECONDARY"
        @click="emit('close')"
      >
        {{ t('reusable.cancel') }}
      </wt-button>
    </template>
  </wt-popup>
</template>

<script setup lang="ts">
import { AgentAbsenceAPI } from '@webitel/api-services/api';
import type { WfmLookupEntity } from '@webitel/api-services/gen/models';
import { getAbsencePeriodErrors } from '@webitel/api-services/validations';
import { ButtonColor, ComponentSize } from '@webitel/ui-sdk/enums';
import { type Component, computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import AgentsAbsencesPopupAbsences from './agents-absences-popup-absences.vue';
import AgentsAbsencesPopupAgents from './agents-absences-popup-agents.vue';
import {
	type AbsencePeriod,
	getDefaultAbsencePeriod,
} from './scripts/absencePeriod';

const props = defineProps<{
	/** [Claude] The agents checked on the page: the Agents tab starts with them. */
	agents: WfmLookupEntity[];
}>();

const emit = defineEmits<{
	close: [];
	saved: [];
}>();

const { t } = useI18n();

/**
 * [Claude] Kept apart from `tabs`: `wt-tabs` would make the components reactive.
 * Typed loosely: TS cannot match a tab's component to its `form` key, so each tab's `v-model` is not checked.
 */
const tabComponents: Record<string, Component> = {
	absences: AgentsAbsencesPopupAbsences,
	agents: AgentsAbsencesPopupAgents,
};

const tabs = computed(() => [
	{
		text: t('agentsAbsencesPopup.absences'),
		value: 'absences' as const,
	},
	{
		text: t('objects.agent.agent', 2),
		value: 'agents' as const,
	},
]);

const currentTab = ref(tabs.value[0]);

/**
 * [Claude] The data of both tabs, by tab: they stay when the tabs switch.
 * `agents` is a copy: the tab adds and removes agents, the page's selection stays as it is.
 */
const form = ref<{
	absences: AbsencePeriod[];
	agents: WfmLookupEntity[];
}>({
	absences: [
		getDefaultAbsencePeriod(),
	],
	agents: [
		...props.agents,
	],
});

const isSaving = ref(false);

/** [Claude] Dates are always there (`wt-datepicker` is not clearable), so a row needs only its type. */
const canSave = computed(
	() =>
		!!form.value.absences.length &&
		form.value.absences.every(({ typeId }) => !!typeId) &&
		!getAbsencePeriodErrors(form.value.absences).length &&
		!!form.value.agents.length,
);

/** [Claude] A refusal (e.g. shifts on those days) is notified by the API: the modal stays open with what was entered. */
const save = async () => {
	isSaving.value = true;
	try {
		await AgentAbsenceAPI.addBulk({
			items: form.value.absences.map(({ typeId, start, end }) => ({
				typeId,
				dateFrom: String(start),
				dateTo: String(end),
			})),
			agentIds: form.value.agents.map(({ id }) => String(id)),
		});
		emit('saved');
	} finally {
		isSaving.value = false;
	}
};
</script>
