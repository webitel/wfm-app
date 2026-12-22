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
          v-model:view="view"
          :agents="agents"
          :views="[SchedulerView.Week, SchedulerView.Month]"
        />
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import type { WfmAgentAbsences } from '@webitel/api-services/gen/models';
import { dateToUtcDayTimestamp } from '@webitel/api-services/utils';
import { useClose } from '@webitel/ui-sdk/composables';
import { WfmSections } from '@webitel/ui-sdk/enums';
import {
	periods,
	SchedulerView,
	toIsoDay,
	WtScheduler,
} from '@webitel/ui-sdk/modules/Scheduler';
import { parseISO } from 'date-fns';
import { storeToRefs } from 'pinia';
import { computed, onUnmounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { toAgentSchedule } from '../scripts/toAgentSchedule';
import { useAgentAbsencesStore } from '../stores/agentAbsencesStore';

const { t } = useI18n();
const { close } = useClose(WfmSections.Agents);

const agentAbsencesStore = useAgentAbsencesStore();
const { dataList } = storeToRefs(agentAbsencesStore);
const { initialize, addFilter, $reset } = agentAbsencesStore;

/** [Claude] The store's agents with absences as the days of `wt-scheduler`. */
const agents = computed(() =>
	(dataList.value as WfmAgentAbsences[]).map(toAgentSchedule),
);

const view = ref<SchedulerView>(SchedulerView.Week);

const date = ref(toIsoDay(new Date()));

/** [Claude] The shown period as the `date` filter: the request's `date.from` and `date.to`. */
const period = computed(() => {
	const { start, end } = periods[view.value];
	const day = parseISO(date.value);
	return {
		from: dateToUtcDayTimestamp(start(day)),
		to: dateToUtcDayTimestamp(end(day)),
	};
});

// [Claude] Set before `initialize`, which loads with it; afterwards the store reloads on every change.
watch(
	period,
	(value) =>
		addFilter({
			name: 'date',
			value,
		}),
	{
		immediate: true,
	},
);

initialize();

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
