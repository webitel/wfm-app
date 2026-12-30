<template>
  <!-- [Claude] The schedule page: the header and the scheduler of its agents with the Forecast row. -->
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
          :agents="agentsDataList"
          :total="agentsAggs?.total"
          :next="agentsNext"
          :loading="isAgentsLoading"
          :schedule="scheduleItemInstance"
          :calendar="agentsAggs?.calendar"
          :holidays="agentsAggs?.holidays"
          :forecast="forecast"
          :planned="planned"
          @load-more="appendAgents"
          @change="changePeriod"
        />
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import {
	type AgentsWorkingScheduleListAggs,
	WorkingSchedulesAPI,
} from '@webitel/api-services/api';
import type {
	WfmDateRange,
	WfmReadWorkingSchedulePlannedResponse,
} from '@webitel/api-services/gen/models';
import { utcDayTimestampToIsoDay } from '@webitel/api-services/utils';
import { useClose } from '@webitel/ui-sdk/composables';
import { WfmSections } from '@webitel/ui-sdk/enums';
import { WtScheduler } from '@webitel/ui-sdk/modules/Scheduler';
import { storeToRefs } from 'pinia';
import { computed, nextTick, onUnmounted, ref } from 'vue';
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
	isLoading: isAgentsLoading,
} = storeToRefs(scheduleAgentsStore);
const {
	initialize: initializeAgents,
	appendToDataList: appendAgents,
	hasFilter: hasAgentsFilter,
	addFilter: addAgentsFilter,
	$reset: resetAgents,
} = scheduleAgentsStore;

/** [Claude] What the search answers beside the agents (`AgentsWorkingScheduleAPI.getList`): how many match on all pages, the schedule's calendar and the holidays of the period. */
const agentsAggs = computed(
	() => aggs.value as AgentsWorkingScheduleListAggs | undefined,
);

/** [Claude] Any day of the shown week, `YYYY-MM-DD`: the schedule's first day once it loads. */
const date = ref('');

/**
 * [Claude] TEMP: the scheduler's own forecast type, taken from its prop: the lib doesn't export a type the API doesn't have yet.
 * After `gen:api` brings `days` and `hours`, use `WfmReadWorkingScheduleForecastResponse` and drop it.
 */
type SchedulerForecast = NonNullable<
	InstanceType<typeof WtScheduler>['$props']['forecast']
>;

/** [Claude] The agents the shown days need, per day and per hour: the scheduler's Forecast row (`{}` — the row with 0 until it loads). */
const forecast = ref<SchedulerForecast>({});

/** [Claude] The agents on a shift in the shown days, per day and per 15 minutes: the planned bars of the Forecast row. */
const planned = ref<WfmReadWorkingSchedulePlannedResponse>();

/** [Claude] The period of the last forecast request: a slower answer for a period already left is dropped, so it can't overwrite the shown one. */
let forecastPeriod: WfmDateRange | undefined;

/**
 * [Claude] The Forecast row of the shown days: both at once, the forecast and what is planned.
 * A failure is notified by the API; the row then shows 0, not the previous period's numbers under the new days.
 */
const loadForecast = async (period: WfmDateRange) => {
	forecastPeriod = period;
	try {
		const [forecastResponse, plannedResponse] = await Promise.all([
			WorkingSchedulesAPI.getForecast({
				itemId: props.id,
				date: period,
			}),
			WorkingSchedulesAPI.getPlanned({
				itemId: props.id,
				date: period,
			}),
		]);
		if (period !== forecastPeriod) return;
		// [Claude] TEMP: the API type still has only `items`; drop the cast after `gen:api` brings `days` and `hours`.
		forecast.value = forecastResponse as SchedulerForecast;
		planned.value = plannedResponse;
	} catch {
		if (period !== forecastPeriod) return;
		forecast.value = {};
		planned.value = undefined;
	}
};

/**
 * [Claude] The scheduler's shown days, also on its first render: the agents' `date` filter (`date.from`, `date.to`)
 * and the Forecast row. The first one on each visit loads the agents of this schedule, so the search never goes without a period; later ones reload them from page 1.
 * "First" is "no `date` filter yet": `$reset` drops the filters and `parentId`, but keeps the store's internal `isStoreSetUp`.
 */
const changePeriod = async (value: WfmDateRange) => {
	const isFirstPeriod = !hasAgentsFilter('date');
	loadForecast(value);
	addAgentsFilter({
		name: 'date',
		value,
	});
	if (isFirstPeriod) {
		/*
		 * [Claude] On a repeat visit the store is already set up, so its filters watcher reacts to the new `date` filter.
		 * Lets it run first, while there is no `parentId` yet (it loads nothing then), so only `initializeAgents` sends the request.
		 */
		await nextTick();
		await initializeAgents({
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
		date.value = utcDayTimestampToIsoDay(startDateAt);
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
