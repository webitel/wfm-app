<template>
  <wt-popup
    :shown="shown"
    class="schedule-popup"
    :size="ComponentSize.MD"
    @close="emit('close')"
  >
    <template #title>
      {{ schedule ? t('schedules.editSchedule') : t('schedules.createSchedule') }}
    </template>

    <template #main>
      <section class="schedule-popup__form">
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
        :disabled="r$.$invalid"
        :loading="loading"
        @click="save"
      >
        {{ t('reusable.save') }}
      </wt-button>
      <wt-button
        :color="ButtonColor.SECONDARY"
        @click="emit('close')"
      >
        {{ t('reusable.cancel') }}
      </wt-button>
    </template>
  </wt-popup>

  <schedule-edit-confirmation-popup
    :changes="changesToConfirm"
    @close="changesToConfirm = null"
    @confirm="confirm"
  />
</template>

<script setup lang="ts">
import { useRegleSchema } from '@regle/schemas';
import { CalendarsAPI, SkillsAPI, TeamsAPI } from '@webitel/api-services/api';
import {
	type WfmWorkingSchedule,
	WfmWorkingScheduleState,
} from '@webitel/api-services/gen/models';
import { minToSec, secToMin } from '@webitel/api-services/scripts';
import { getDefaultsFromZodSchema } from '@webitel/api-services/utils';
import { workingScheduleSchema } from '@webitel/api-services/validations';
import { ButtonColor, ComponentSize } from '@webitel/ui-sdk/enums';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { ScheduleChangedField } from '../enums/ScheduleChangedField';
import ScheduleEditConfirmationPopup from './schedule-edit-confirmation-popup.vue';

const props = defineProps<{
	shown: boolean;
	/** [Claude] The schedule to edit, as read; none = create a new one. */
	schedule?: WfmWorkingSchedule | null;
	loading?: boolean;
}>();

const emit = defineEmits<{
	close: [];
	save: [
		schedule: WfmWorkingSchedule,
	];
}>();

const { t } = useI18n();

const draft = ref<WfmWorkingSchedule>({});

const { r$ } = useRegleSchema(draft, workingScheduleSchema, {
	autoDirty: true,
});

watch(
	() => props.shown,
	(isShown) => {
		if (isShown)
			r$.$reset({
				// [Claude] A new schedule takes the schema defaults; an edited one is copied, since
				// [Claude] parsing it would drop the fields the schema does not list (id, etag, state).
				toState: props.schedule
					? {
							...props.schedule,
						}
					: (getDefaultsFromZodSchema(
							workingScheduleSchema,
							{},
						) as WfmWorkingSchedule),
			});
	},
);

// [Claude] In an active schedule only the outside-activity switch can change.
const isActiveState = computed(
	() =>
		props.schedule?.state ===
		WfmWorkingScheduleState.WorkingScheduleStateActive,
);

/* [Claude] ------------------------------------------------- Edit confirmation */

const changesToConfirm = ref<ScheduleChangedField | null>(null);

const confirm = () => {
	changesToConfirm.value = null;
	emit('save', draft.value);
};

/**
 * [Claude] US_05.04: a new team or calendar deletes every shift; a period that no longer covers
 * the old one deletes the shifts outside it; anything else keeps them.
 */
const getChangedField = () => {
	if (!props.schedule) return ScheduleChangedField.Other;
	if (
		props.schedule.team?.id !== draft.value.team?.id ||
		props.schedule.calendar?.id !== draft.value.calendar?.id
	) {
		return ScheduleChangedField.Assignment;
	}
	if (
		Number(draft.value.startDateAt) > Number(props.schedule.startDateAt) ||
		Number(draft.value.endDateAt) < Number(props.schedule.endDateAt)
	) {
		return ScheduleChangedField.Period;
	}
	return ScheduleChangedField.Other;
};

// [Claude] Other needs no confirmation: the popup shows nothing for it, so save at once.
const save = () => {
	changesToConfirm.value = getChangedField();
	if (changesToConfirm.value === ScheduleChangedField.Other) confirm();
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
