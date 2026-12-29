<template>
  <!-- [Claude] The Absences tab: the absences to write, one row per type and period. -->
  <wt-editable-list
    v-model="periods"
    :headers="headers"
    :create-row="getDefaultAbsencePeriod"
  >
    <!-- [Claude] The popup's tabs: in the list's header, beside its add icon, as in Figma. -->
    <template #title>
      <slot name="title" />
    </template>
    <template #typeId="{ item }">
      <wt-single-select
        v-model="item.typeId"
        :options="absenceTypes"
        :placeholder="t('agentsAbsencesPopup.typeOfAbsence')"
        :show-clear="false"
        data-key="value"
        option-label="label"
        option-value="value"
      />
    </template>
    <!-- [Claude] `wt-datepicker` shifts only its value to `timezone`, so the bounds go as the day it shows (00:00 UTC → that day): Start ≤ End. -->
    <template #start="{ item }">
      <wt-datepicker
        v-model="item.start"
        :max-date="toZonedTime(item.end, 'UTC')"
        timezone="UTC"
      />
    </template>
    <template #end="{ item, index }">
      <wt-datepicker
        v-model="item.end"
        :min-date="toZonedTime(item.start, 'UTC')"
        :regle-validation="getRangeValidation(index, 'end')"
        timezone="UTC"
      />
    </template>
  </wt-editable-list>
</template>

<script setup lang="ts">
import { WfmAbsenceType } from '@webitel/api-services/gen/models';
import { getAbsencePeriodErrors } from '@webitel/api-services/validations';
import { useTimeRangesValidation } from '@webitel/ui-datalist/card';
import { toZonedTime } from 'date-fns-tz';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import {
	type AbsencePeriod,
	getDefaultAbsencePeriod,
} from './scripts/absencePeriod';

/** [Claude] The rows live in the popup: they stay when the tabs switch. */
const periods = defineModel<AbsencePeriod[]>({
	required: true,
});

const { t } = useI18n();

/** [Claude] All of `WfmAbsenceType` but `UNSPECIFIED` (no absence), with their names. */
const absenceTypes = computed(() =>
	Object.values(WfmAbsenceType)
		.filter((type) => type !== WfmAbsenceType.AbsenceTypeUnspecified)
		.map((type) => ({
			label: t(`objects.absenceType.${type}`),
			value: type,
		})),
);

const headers = computed(() => [
	{
		value: 'typeId',
		text: t('agentsAbsencesPopup.typeOfAbsence'),
	},
	{
		value: 'start',
		text: t('webitelUI.scheduler.startDate'),
	},
	{
		value: 'end',
		text: t('webitelUI.scheduler.endDate'),
	},
]);

/** [Claude] Periods of the rows must not share a day: the error under End date. */
const { getRangeValidation } = useTimeRangesValidation(
	periods,
	getAbsencePeriodErrors,
);
</script>
