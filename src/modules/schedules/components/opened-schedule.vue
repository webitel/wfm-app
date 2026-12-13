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
          :agents="agentsDataList"
          :schedule="scheduleItemInstance"
        />
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import { useClose } from '@webitel/ui-sdk/composables';
import { WfmSections } from '@webitel/ui-sdk/enums';
import { WtScheduler } from '@webitel/ui-sdk/modules/Scheduler';
import { formatInTimeZone } from 'date-fns-tz';
import { storeToRefs } from 'pinia';
import { computed, onMounted, onUnmounted, ref } from 'vue';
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
const { dataList: agentsDataList } = storeToRefs(scheduleAgentsStore);
const { initialize: initializeAgents, $reset: resetAgents } =
	scheduleAgentsStore;

/** [Claude] Any day of the shown week, `YYYY-MM-DD`: the schedule's first day once it loads. */
const date = ref('');

const initialize = async () => {
	await initializeSchedule({
		itemId: props.id,
	});
	const { startDateAt } = scheduleItemInstance.value;
	// [Claude] A contract date is 00:00 UTC of the day in epoch ms, so its UTC day is the day itself.
	if (startDateAt) {
		date.value = formatInTimeZone(Number(startDateAt), 'UTC', 'yyyy-MM-dd');
	}
	await initializeAgents({
		parentId: props.id,
	});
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
