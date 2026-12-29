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
        <header class="table-title">
          <wt-tabs
            :current="tab"
            :tabs="[tab]"
          />
        </header>

        <wt-scheduler
          v-model:date="date"
          v-model:selected-ids="selectedIds"
          :agents="agents"
          :total="total"
          :next="next"
          :loading="isLoading"
          :views="[SchedulerView.Week, SchedulerView.Month]"
          @load-more="appendToDataList"
          @change="changePeriod"
        />
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import type { AgentAbsenceListAggs } from '@webitel/api-services/api';
import type {
	WfmAgentAbsences,
	WfmDateRange,
} from '@webitel/api-services/gen/models';
import { useClose } from '@webitel/ui-sdk/composables';
import { IconAction, WfmSections } from '@webitel/ui-sdk/enums';
import {
	SchedulerView,
	toIsoDay,
	WtScheduler,
} from '@webitel/ui-sdk/modules/Scheduler';
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { RouteNames } from '../../../app/router/_internals/RouteNames.enum';
import { toAgentSchedule } from '../scripts/toAgentSchedule';
import { useAgentAbsencesStore } from '../stores/agentAbsencesStore';

const { t } = useI18n();
const { close } = useClose(RouteNames.StartPage);

const agentAbsencesStore = useAgentAbsencesStore();
const { dataList, aggs, next, isLoading } = storeToRefs(agentAbsencesStore);
const {
	initialize,
	hasFilter,
	addFilter,
	appendToDataList,
	updatePage,
	loadDataList,
} = agentAbsencesStore;

/** [Claude] The store's agents with absences as the days of `wt-scheduler`. */
const agents = computed(() =>
	(dataList.value as WfmAgentAbsences[]).map(toAgentSchedule),
);

/** [Claude] Agents that match the filters, on all pages: the search answers it beside the agents (`aggs`). */
const total = computed(
	() => (aggs.value as AgentAbsenceListAggs | undefined)?.total,
);

const date = ref(toIsoDay(new Date()));

/** [Claude] The ids of the agents checked in the scheduler, for the bulk actions. */
const selectedIds = ref<string[]>([]);

/**
 * [Claude] The scheduler's shown days, also on its first render: the `date` filter (`date.from`, `date.to`).
 * The very first one loads the agents, so the search never goes without a period; later ones reload them from page 1.
 * The store is not reset on leaving (its reset would reload without a period), so on a later visit the `date` filter is
 * already there, and the first period of that visit only reloads the agents through the store's filters watcher.
 */
const changePeriod = (value: WfmDateRange) => {
	const isFirstPeriod = !hasFilter('date');
	addFilter({
		name: 'date',
		value,
	});
	if (isFirstPeriod) {
		initialize();
	}
};

const refresh = () => {
	updatePage(1);
	loadDataList();
};

/** [Claude] The page's only tab, per Figma. */
const tab = computed(() => ({
	text: t(`startPage.${WfmSections.Agents}.name`),
	value: WfmSections.Agents,
}));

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
