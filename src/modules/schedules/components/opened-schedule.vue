<template>
  <!-- [Claude] The schedule page: only the header until US_05.05 builds its agents and calendar. -->
  <wt-page-wrapper :actions-panel="false">
    <template #header>
      <wt-page-header
        :secondary-action="close"
        hide-primary
      >
        <wt-breadcrumb :path="path" />
      </wt-page-header>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import { WorkingSchedulesAPI } from '@webitel/api-services/api';
import type { WfmWorkingSchedule } from '@webitel/api-services/gen/models';
import { useClose } from '@webitel/ui-sdk/composables';
import { WfmSections } from '@webitel/ui-sdk/enums';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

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
