<template>
  <!-- [Claude] The schedule page: the header and the week scheduler of its agents; shifts come with US_05.05. -->
  <wt-page-wrapper
    :actions-panel="false"
    class="opened-schedule"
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
      <section class="opened-schedule__content">
        <wt-scheduler
          v-if="date"
          v-model:date="date"
          v-model:selected="selectedAgents"
          :agents="agentsDataList"
          :total="agentsAggs?.total"
          :next="agentsNext"
          :schedule="scheduleItemInstance"
          :calendar="agentsAggs?.calendar"
          :holidays="agentsAggs?.holidays"
          @next="appendAgents"
          @change="changePeriod"
        />
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import type {
	WfmDateRange,
	WfmHoliday,
	WfmScheduleCalendar,
} from '@webitel/api-services/gen/models';
import { useClose } from '@webitel/ui-sdk/composables';
import { WfmSections } from '@webitel/ui-sdk/enums';
import {
	fromUtcDayTimestamp,
	WtScheduler,
} from '@webitel/ui-sdk/modules/Scheduler';
import { storeToRefs } from 'pinia';
import { computed, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { useScheduleAgentsStore } from '../stores/agents/scheduleAgentsStore';
import { useScheduleCardStore } from '../stores/card/scheduleCardStore';

const props = defineProps<{
	id: string;
}>();

const { t } = useI18n();
const { close } = useClose(WfmSections.Schedules);

const scheduleCardStore = useScheduleCardStore();
const { originalItemInstance: scheduleItemInstance } =
	storeToRefs(scheduleCardStore);
const { initialize: initializeSchedule, $reset: resetSchedule } =
	scheduleCardStore;

const scheduleAgentsStore = useScheduleAgentsStore();
const {
	dataList: agentsDataList,
	aggs,
	next: agentsNext,
	isStoreSetUp: isAgentsStoreSetUp,
} = storeToRefs(scheduleAgentsStore);
const {
	initialize: initializeAgents,
	appendToDataList: appendAgents,
	addFilter: addAgentsFilter,
	$reset: resetAgents,
} = scheduleAgentsStore;

/** [Claude] What the search answers beside the agents (`AgentsWorkingScheduleAPI.getList`): how many match on all pages, the schedule's calendar and the holidays of the period. */
const agentsAggs = computed(
	() =>
		aggs.value as
			| {
					total?: string;
					calendar?: WfmScheduleCalendar;
					holidays?: WfmHoliday[];
			  }
			| undefined,
);

/** [Claude] The ids of the agents checked in the scheduler, for the bulk actions. */
const selectedAgents = ref<string[]>([]);

/** [Claude] Any day of the shown week, `YYYY-MM-DD`: the schedule's first day once it loads. */
const date = ref('');

/**
 * [Claude] The scheduler's shown days, also on its first render: the agents' `date` filter (`date.from`, `date.to`).
 * The first one loads the agents, so the search never goes without a period; later ones reload them from page 1.
 */
const changePeriod = (value: WfmDateRange) => {
	addAgentsFilter({
		name: 'date',
		value,
	});
	if (!isAgentsStoreSetUp.value) {
		initializeAgents({
			parentId: props.id,
		});
	}
};

const initialize = async () => {
	await initializeSchedule({
		itemId: props.id,
	});
	const { startDateAt } = scheduleItemInstance.value;
	if (startDateAt) {
		date.value = fromUtcDayTimestamp(startDateAt);
	}
};

initialize();

onUnmounted(() => {
	resetAgents();
	resetSchedule();
});

const path = computed(() => [
	{
		name: t('wfm'),
		route: '/start-page',
	},
	{
		name: t('startPage.schedules.name'),
		route: '/schedules',
	},
	{
		name: scheduleItemInstance.value?.name ?? '',
	},
]);
</script>

<style scoped>
.opened-schedule {
  height: 100%;
}

.opened-schedule__content {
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
