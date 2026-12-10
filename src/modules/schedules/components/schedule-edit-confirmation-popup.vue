<template>
  <!-- [Claude] Edit schedule confirmation (US_05.04): what saving does to the shifts. -->
  <wt-popup
    :shown="!!text"
    class="schedule-edit-confirmation-popup"
    :size="ComponentSize.SM"
    @close="emit('close')"
  >
    <template #title>
      {{ t('schedules.editConfirmation') }}
    </template>
    <template #main>
      <p class="schedule-edit-confirmation-popup__text">
        {{ text }}
      </p>
    </template>
    <template #actions>
      <wt-button @click="emit('confirm')">
        {{ t('vocabulary.yes') }}
      </wt-button>
      <wt-button
        :color="ButtonColor.SECONDARY"
        @click="emit('close')"
      >
        {{ t('vocabulary.no') }}
      </wt-button>
    </template>
  </wt-popup>
</template>

<script setup lang="ts">
import { ButtonColor, ComponentSize } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { ScheduleChangedField } from '../enums/ScheduleChangedField';

const props = defineProps<{
	/** [Claude] Shown while the changes delete shifts. */
	changes?: ScheduleChangedField | null;
}>();

const emit = defineEmits<{
	confirm: [];
	close: [];
}>();

const { t } = useI18n();

const text = computed(() =>
	props.changes && props.changes !== ScheduleChangedField.Other
		? t(`schedules.editConfirmationText.${props.changes}`)
		: '',
);
</script>

<style scoped>
.schedule-edit-confirmation-popup__text {
  text-align: center;
}
</style>
