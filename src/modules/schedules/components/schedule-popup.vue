<template>
  <wt-popup
    :shown="!!scheduleId"
    class="schedule-popup"
    :size="ComponentSize.MD"
    @close="close"
  >
    <template #title>
      {{ isNew ? t('schedules.createSchedule') : t('schedules.editSchedule') }}
    </template>

    <template #main>
      <wt-loader v-if="isLoading" />
      <section
        v-else
        class="schedule-popup__form"
      >
        <wt-input-text
          v-model:model-value="draft.name"
          :disabled="isActiveState"
          :label="t('reusable.name')"
          :regle-validation="r$.$fields.name"
          required
        />
        <wt-single-select
          v-model:model-value="draft.team"
          :disabled="isActiveState"
          :label="t('objects.team', 1)"
          :regle-validation="r$.$fields.team"
          :search-method="TeamsAPI.getLookup"
          required
        />
        <wt-single-select
          v-model:model-value="draft.calendar"
          :disabled="isActiveState"
          :label="t('objects.calendar', 1)"
          :regle-validation="r$.$fields.calendar"
          :search-method="CalendarsAPI.getLookup"
          required
        />

        <div class="schedule-popup__row">
          <!-- [Claude] A date of the contract is 00:00 UTC of the day, so the pickers work in UTC. -->
          <wt-datepicker
            v-model:model-value="draft.startDateAt"
            :disabled="isActiveState"
            :label="t('schedules.startDate')"
            :regle-validation="r$.$fields.startDateAt"
            timezone="UTC"
            required
          />
          <wt-datepicker
            v-model:model-value="draft.endDateAt"
            :disabled="isActiveState"
            :label="t('schedules.endDate')"
            :regle-validation="r$.$fields.endDateAt"
            timezone="UTC"
            required
          />
          <wt-timepicker
            :disabled="isActiveState"
            :label="t('schedules.timelineFrom')"
            :model-value="minToSec(Number(draft.startTimeAt ?? 0))"
            format="hh:mm"
            @update:model-value="draft.startTimeAt = String(secToMin($event))"
          />
          <wt-timepicker
            :disabled="isActiveState"
            :label="t('schedules.timelineTo')"
            :model-value="minToSec(Number(draft.endTimeAt ?? 0))"
            format="hh:mm"
            @update:model-value="draft.endTimeAt = String(secToMin($event))"
          />
        </div>

        <wt-multi-select
          v-model:model-value="draft.extraSkills"
          :disabled="isActiveState"
          :label="t('schedules.specialTimeSkills')"
          :search-method="SkillsAPI.getLookup"
          chips-view
        />

        <wt-switcher
          v-model:model-value="draft.blockOutsideActivity"
          :label="t('schedules.blockOutsideActivity')"
        />
      </section>
    </template>

    <template #actions>
      <wt-button
        :disabled="isLoading || r$.$invalid"
        :loading="isSaving"
        @click="save"
      >
        {{ t('reusable.save') }}
      </wt-button>
      <wt-button
        :color="ButtonColor.SECONDARY"
        @click="close"
      >
        {{ t('reusable.cancel') }}
      </wt-button>
    </template>
  </wt-popup>

  <schedule-edit-confirmation-popup
    :callback="runSave"
    :changed-field="changedField"
    :shown="isConfirmationShown"
    @close="isConfirmationShown = false"
  />
</template>

<script setup lang="ts">
import { useRegleSchema } from '@regle/schemas';
import {
	CalendarsAPI,
	SkillsAPI,
	TeamsAPI,
	WorkingSchedulesAPI,
} from '@webitel/api-services/api';
import {
	type WfmWorkingSchedule,
	WfmWorkingScheduleState,
} from '@webitel/api-services/gen/models';
import { minToSec, secToMin } from '@webitel/api-services/scripts';
import { getDefaultsFromZodSchema } from '@webitel/api-services/utils';
import { workingScheduleSchema } from '@webitel/api-services/validations';
import { useClose } from '@webitel/ui-sdk/composables';
import { ButtonColor, ComponentSize, WfmSections } from '@webitel/ui-sdk/enums';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { ScheduleChangedField } from '../enums/ScheduleChangedField';
import ScheduleEditConfirmationPopup from './schedule-edit-confirmation-popup.vue';

const emit = defineEmits<{
	saved: [];
}>();

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const scheduleId = computed(() => route.params.id as string | undefined);
const isNew = computed(() => scheduleId.value === 'new');

const { close } = useClose(WfmSections.Schedules);

const draft = ref<WfmWorkingSchedule>({});
const schedule = ref<WfmWorkingSchedule | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);

const { r$ } = useRegleSchema(draft, workingScheduleSchema, {
	autoDirty: true,
});

// [Claude] Edit reads the schedule first: the update needs its latest etag.
const loadSchedule = async () => {
	if (isNew.value) return null;
	isLoading.value = true;
	try {
		return await WorkingSchedulesAPI.get({
			itemId: scheduleId.value as string,
		});
	} finally {
		isLoading.value = false;
	}
};

watch(
	scheduleId,
	async (id) => {
		if (!id) return;
		schedule.value = await loadSchedule();
		r$.$reset({
			// [Claude] A new schedule takes the schema defaults; an edited one is copied, since
			// [Claude] parsing it would drop the fields the schema does not list (id, etag, state).
			toState: schedule.value
				? {
						...schedule.value,
					}
				: (getDefaultsFromZodSchema(
						workingScheduleSchema,
						{},
					) as WfmWorkingSchedule),
		});
	},
	{
		immediate: true,
	},
);

// [Claude] In an active schedule only the outside-activity switch can change.
const isActiveState = computed(
	() =>
		schedule.value?.state ===
		WfmWorkingScheduleState.WorkingScheduleStateActive,
);

/* [Claude] ------------------------------------------------- Edit confirmation */

// [Claude] US_05.04: a new team or calendar deletes every shift.
const isAssignmentChanged = computed(
	() =>
		!!schedule.value &&
		(schedule.value.team?.id !== draft.value.team?.id ||
			schedule.value.calendar?.id !== draft.value.calendar?.id),
);

// [Claude] US_05.04: a period that no longer covers the old one deletes the shifts outside it.
const isPeriodNarrowed = computed(
	() =>
		!!schedule.value &&
		(Number(draft.value.startDateAt) > Number(schedule.value.startDateAt) ||
			Number(draft.value.endDateAt) < Number(schedule.value.endDateAt)),
);

const changedField = computed(() => {
	if (isAssignmentChanged.value) return ScheduleChangedField.Assignment;
	if (isPeriodNarrowed.value) return ScheduleChangedField.Period;
	return null;
});

const isConfirmationShown = ref(false);

const create = async () => {
	const { id } = await WorkingSchedulesAPI.add({
		itemInstance: draft.value,
	});
	return router.push({
		name: `${WfmSections.Schedules}-card`,
		params: {
			id,
		},
	});
};

/**
 * [Claude] A draft saves its header, then the switch if it changed; an active schedule only the
 * switch. The contract makes them two calls, so it is not one atomic save as US_05.04 asks.
 */
const update = async ({
	id,
	state,
	etag,
	blockOutsideActivity,
}: WfmWorkingSchedule) => {
	const itemId = id as string;
	const latestEtag =
		state === WfmWorkingScheduleState.WorkingScheduleStateDraft
			? (
					await WorkingSchedulesAPI.update({
						itemId,
						itemInstance: draft.value,
					})
				).etag
			: etag;
	if (draft.value.blockOutsideActivity !== blockOutsideActivity) {
		await WorkingSchedulesAPI.updateBlockOutsideActivity({
			itemId,
			blockOutsideActivity: !!draft.value.blockOutsideActivity,
			etag: latestEtag as string,
		});
	}
	await close();
	emit('saved');
};

const runSave = async () => {
	isSaving.value = true;
	try {
		await (schedule.value ? update(schedule.value) : create());
	} finally {
		isSaving.value = false;
	}
};

const save = () => {
	if (changedField.value) {
		isConfirmationShown.value = true;
		return;
	}
	return runSave();
};
</script>

<style scoped>
.schedule-popup__form {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

/* [Claude] Figma: Start date, End date, Timeline from, Timeline to in one row. */
.schedule-popup__row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-sm);
}
</style>
