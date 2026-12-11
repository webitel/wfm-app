<template>
  <!-- [Claude] The schedule page: the header and the Scheduler skeleton; its parts come task by task. -->
  <wt-page-wrapper :actions-panel="false">
    <template #header>
      <wt-page-header
        :secondary-action="close"
        hide-primary
      >
        <wt-breadcrumb :path="path" />
      </wt-page-header>
    </template>

    <template #main>
      <section class="opened-schedule">
        <scheduler
          v-if="schedulerProps.date"
          v-model:forecast-collapsed="forecastCollapsed"
          v-bind="schedulerProps"
          :forecast="forecast"
          @change="period = $event"
        >
          <template #controls>
            <!-- [Claude] Temporary view switch until Scheduler controls (US_05.08) replace it. -->
            <wt-tabs
              :current="currentViewTab"
              :tabs="viewTabs"
              @change="changeView"
            />
          </template>
        </scheduler>
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import { useClose } from '@webitel/ui-sdk/composables';
import { WfmSections } from '@webitel/ui-sdk/enums';
import { Scheduler } from '@webitel/ui-sdk/modules/Scheduler';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { WorkingSchedulesAPI } from '../api/workingSchedules';
import { useScheduleForecast } from '../composables/useScheduleForecast';
import { useTemporarySchedulerProps } from '../composables/useTemporarySchedulerProps';

const props = defineProps<{
	id: string;
}>();

const { t } = useI18n();
const { close } = useClose(WfmSections.Schedules);

const schedule = ref<WfmWorkingSchedule | null>(null);

watch(
	() => props.id,
	async (itemId) => {
		schedule.value = await WorkingSchedulesAPI.get({
			itemId,
		});
	},
	{
		immediate: true,
	},
);

const { schedulerProps, viewTabs, currentViewTab, changeView } =
	useTemporarySchedulerProps(schedule);

const { forecast, period } = useScheduleForecast(
	() => schedule.value?.id,
	() => schedulerProps.value.view,
);

const forecastCollapsed = ref(false);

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
		name: schedule.value?.name ?? '',
	},
]);
</script>

<style scoped>
.opened-schedule {
  height: 100%;
  min-height: 0;
}
</style>
