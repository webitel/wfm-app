<template>
  <wt-page-wrapper
    :actions-panel="false"
    class="the-agents"
  >
    <template #header>
      <wt-page-header
        :secondary-action="close"
        hide-primary
      >
        <wt-breadcrumb :path="path" />
      </wt-page-header>
    </template>

    <template #main>
      <section class="the-agents__content">
        <wt-scheduler
          v-model:date="date"
          v-model:selected="selected"
          :agents="agents"
          :total="total"
          :next="next"
          :views="[SchedulerView.Week, SchedulerView.Month]"
          @next="appendToDataList"
          @change="changePeriod"
        />
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import type {
	WfmAgentAbsences,
	WfmDateRange,
	WfmSearchAgentsAbsencesResponse,
} from '@webitel/api-services/gen/models';
import { useClose } from '@webitel/ui-sdk/composables';
import { WfmSections } from '@webitel/ui-sdk/enums';
import {
	SchedulerView,
	toIsoDay,
	WtScheduler,
} from '@webitel/ui-sdk/modules/Scheduler';
import { storeToRefs } from 'pinia';
import { computed, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { toAgentSchedule } from '../scripts/toAgentSchedule';
import { useAgentAbsencesStore } from '../stores/agentAbsencesStore';

const { t } = useI18n();
const { close } = useClose(WfmSections.Agents);

const agentAbsencesStore = useAgentAbsencesStore();
const { dataList, aggs, next, isStoreSetUp } = storeToRefs(agentAbsencesStore);
const { initialize, addFilter, appendToDataList, $reset } = agentAbsencesStore;

/** [Claude] The store's agents with absences as the days of `wt-scheduler`. */
const agents = computed(() =>
	(dataList.value as WfmAgentAbsences[]).map(toAgentSchedule),
);

/** [Claude] Agents that match the filters, on all pages: the search answers it beside the agents (`aggs`). */
const total = computed(
	() =>
		(aggs.value as Pick<WfmSearchAgentsAbsencesResponse, 'total'> | undefined)
			?.total,
);

const date = ref(toIsoDay(new Date()));

/** [Claude] The ids of the agents checked in the scheduler, for the bulk actions. */
const selected = ref<string[]>([]);

/**
 * [Claude] The scheduler's shown days, also on its first render: the `date` filter (`date.from`, `date.to`).
 * The first one loads the agents, so the search never goes without a period; later ones reload them from page 1.
 */
const changePeriod = (value: WfmDateRange) => {
	addFilter({
		name: 'date',
		value,
	});
	if (!isStoreSetUp.value) {
		initialize();
	}
};

onUnmounted(() => {
	$reset();
});

const path = computed(() => [
	{
		name: t('wfm'),
		route: '/start-page',
	},
	{
		name: t(`startPage.${WfmSections.Agents}.name`),
	},
]);
</script>

<style scoped>
.the-agents {
  height: 100%;
}

.the-agents__content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: var(--spacing-xs);
  background: var(--content-wrapper-color);
  border-radius: var(--border-radius);
}
</style>
