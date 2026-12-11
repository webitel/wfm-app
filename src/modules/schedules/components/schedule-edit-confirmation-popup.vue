<template>
  <!-- [Claude] Edit schedule confirmation (US_05.04): what saving does to the shifts. -->
  <wt-confirm-dialog
    :callback="callback"
    :shown="shown"
    :title="t('schedules.editConfirmation')"
    class="schedule-edit-confirmation-popup"
    @close="emit('close')"
  >
    <template #main>
      <p class="schedule-edit-confirmation-popup__text">
        {{ text }}
      </p>
    </template>
    <template #actions="{ confirm, close, isDeleting }">
      <wt-button
        :loading="isDeleting"
        @click="confirm"
      >
        {{ t('vocabulary.yes') }}
      </wt-button>
      <wt-button
        :color="ButtonColor.SECONDARY"
        :disabled="isDeleting"
        @click="close"
      >
        {{ t('vocabulary.no') }}
      </wt-button>
    </template>
  </wt-confirm-dialog>
</template>

<script setup lang="ts">
import { ButtonColor } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import type { ScheduleChangedField } from '../enums/ScheduleChangedField';

const props = defineProps<{
	shown: boolean;
	changedField?: ScheduleChangedField | null;
	callback: () => Promise<unknown>;
}>();

const emit = defineEmits<{
	close: [];
}>();

const { t } = useI18n();

const text = computed(() =>
	props.changedField
		? t(`schedules.editConfirmationText.${props.changedField}`)
		: '',
);
</script>

<style scoped>
.schedule-edit-confirmation-popup__text {
  text-align: center;
}
</style>
