import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import { SchedulerView } from '@webitel/ui-sdk/enums';
import { toSchedulerDate } from '@webitel/ui-sdk/modules/Scheduler';
import { computed, type Ref, ref } from 'vue';

/**
 * [Claude] TEMPORARY: feeds the Scheduler skeleton on the schedule page until its own parts come.
 * Each piece goes away with its task (see the Scheduler plan):
 * - the view switch → Scheduler controls (US_05.08–05.10);
 * - resources from `schedule.agents` → the agents column with SearchAgentsWorkingSchedule (US_05.05);
 * - date, range and timeline → the schedule page store, together with the controls.
 * Delete this file when nothing imports it.
 */
export const useTemporarySchedulerProps = (
	schedule: Ref<WfmWorkingSchedule | null>,
) => {
	const view = ref<SchedulerView>(SchedulerView.Week);

	// [Claude] Plain labels: the switch is a stand-in until Scheduler controls come with their i18n.
	const viewTabs: {
		text: string;
		value: SchedulerView;
	}[] = [
		{
			text: 'Day',
			value: SchedulerView.Day,
		},
		{
			text: 'Week',
			value: SchedulerView.Week,
		},
		{
			text: 'Month',
			value: SchedulerView.Month,
		},
	];

	const currentViewTab = computed(() =>
		viewTabs.find(({ value }) => value === view.value),
	);

	const changeView = (tab: { value: SchedulerView }) => {
		view.value = tab.value;
	};

	const toMinutes = (value?: string) =>
		value === undefined || value === '' ? undefined : Number(value);

	const schedulerProps = computed(() => ({
		view: view.value,
		// [Claude] US_05.08: the page opens on the first week of the schedule period.
		date: toSchedulerDate(schedule.value?.startDateAt),
		range: {
			from: toSchedulerDate(schedule.value?.startDateAt),
			to: toSchedulerDate(schedule.value?.endDateAt),
		},
		timeline: {
			from: toMinutes(schedule.value?.startTimeAt),
			to: toMinutes(schedule.value?.endTimeAt),
		},
		resources: (schedule.value?.agents ?? []).map(({ id, name }) => ({
			id: String(id ?? ''),
			name: name ?? '',
		})),
	}));

	return {
		schedulerProps,
		viewTabs,
		currentViewTab,
		changeView,
	};
};
