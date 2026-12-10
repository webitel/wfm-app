<template>
  <wt-page-wrapper
    :actions-panel="false"
    class="table-page"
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
      <section class="table-section">
        <header class="table-title">
          <wt-action-bar
            :include="[IconAction.ADD, IconAction.DELETE]"
            :disabled:delete="!selected.length"
            @click:add="openPopup()"
            @click:delete="askDeleteSelected"
          >
            <template #search-bar>
              <dynamic-filter-search
                :filters-manager="filtersManager"
                :is-filters-restoring="isFiltersRestoring"
                @filter:add="addFilter"
                @filter:update="updateFilter"
                @filter:delete="deleteFilter"
              />
            </template>
          </wt-action-bar>
        </header>

        <delete-confirmation-popup
          :callback="deleteCallback"
          :delete-count="deleteCount"
          :shown="isDeleteConfirmationPopup"
          @close="closeDelete"
        >
          <template
            v-if="deleteMessage"
            #deleteMessage
          >
            {{ deleteMessage }}
          </template>
        </delete-confirmation-popup>

        <schedule-popup
          :loading="isSaving"
          :schedule="editedSchedule"
          :shown="isPopupShown"
          @close="isPopupShown = false"
          @save="save"
        />

        <div class="table-section__table-wrapper">
          <wt-empty
            v-show="showEmpty"
            :image="imageEmpty"
            :primary-action-text="primaryActionTextEmpty"
            :text="textEmpty"
            @click:primary="openPopup()"
          />

          <wt-loader v-show="isLoading" />

          <wt-table
            v-show="dataList.length && !isLoading"
            :data="dataList"
            :headers="shownHeaders"
            :selected="selected"
            reorderable-columns
            resizable-columns
            sortable
            @column-reorder="columnReorder"
            @column-resize="columnResize"
            @sort="updateSort"
            @update:selected="updateSelected"
          >
            <template #name="{ item }">
              <wt-item-link :link="{ name: `${WfmSections.Schedules}-card`, params: { id: item.id } }">
                {{ item.name }}
              </wt-item-link>
            </template>

            <template #team="{ item }">
              {{ item.team?.name }}
            </template>

            <template #calendar="{ item }">
              {{ item.calendar?.name }}
            </template>

            <template #startDate="{ item }">
              <wt-datetime-text
                :datetime="Number(item.startDateAt)"
                :mode="FormatDateMode.DATE"
                timezone="UTC"
              />
            </template>

            <template #endDate="{ item }">
              <wt-datetime-text
                :datetime="Number(item.endDateAt)"
                :mode="FormatDateMode.DATE"
                timezone="UTC"
              />
            </template>

            <template #agents="{ item }">
              {{ item.totalAgents ?? 0 }}
            </template>

            <template #state="{ item }">
              <wt-chip :color="ScheduleStateColorMap[item.state]">
                {{ t(`objects.workingScheduleState.${item.state}`) }}
              </wt-chip>
            </template>

            <template #column-filter="scope">
              <schedules-column-filter v-bind="scope" />
            </template>

            <template #actions="{ item }">
              <wt-icon-action
                :disabled="item.state === WfmWorkingScheduleState.WorkingScheduleStateArchived"
                action="edit"
                @click="openPopup(item)"
              />
              <wt-icon-action
                :disabled="item.state !== WfmWorkingScheduleState.WorkingScheduleStateDraft"
                action="delete"
                @click="askDeleteConfirmation({
                  deleted: [item],
                  callback: () => deleteEls([item]),
                })"
              />
            </template>
          </wt-table>

          <wt-pagination
            :next="next"
            :prev="page > 1"
            :size="size"
            debounce
            @change="updateSize"
            @next="updatePage(page + 1)"
            @prev="updatePage(page - 1)"
          />
        </div>
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import {
	type WfmWorkingSchedule,
	WfmWorkingScheduleState,
} from '@webitel/api-services/gen/models';
import { DynamicFilterSearchComponent as DynamicFilterSearch } from '@webitel/ui-datalist/filters';
import { WtEmpty } from '@webitel/ui-sdk/components';
import { useClose } from '@webitel/ui-sdk/composables';
import { FormatDateMode, IconAction, WfmSections } from '@webitel/ui-sdk/enums';
import DeleteConfirmationPopup from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/components/delete-confirmation-popup.vue';
import { useDeleteConfirmationPopup } from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/composables/useDeleteConfirmationPopup';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

import { WorkingSchedulesAPI } from '../api/workingSchedules';
import { ScheduleStateColorMap } from '../enums/ScheduleStateColorMap';
import { useSchedulesDatalistStore } from '../stores/datalist/schedulesDatalistStore';
import SchedulePopup from './schedule-popup.vue';
import SchedulesColumnFilter from './schedules-column-filter.vue';

// [Claude] No access checks: ui-sdk has no WtObject for working schedules yet.

const { t } = useI18n();
const router = useRouter();
const { close } = useClose('the-start-page');

const schedulesDatalistStore = useSchedulesDatalistStore();

const {
	dataList,
	selected,
	error,
	isLoading,
	page,
	size,
	next,
	shownHeaders,
	filtersManager,
	isFiltersRestoring,
} = storeToRefs(schedulesDatalistStore);

const {
	initialize,
	loadDataList,
	updateSelected,
	updatePage,
	updateSize,
	updateSort,
	columnResize,
	columnReorder,
	deleteEls,
	addFilter,
	updateFilter,
	deleteFilter,
} = schedulesDatalistStore;

initialize();

const {
	isVisible: isDeleteConfirmationPopup,
	deleteCount,
	deleteCallback,
	askDeleteConfirmation,
	closeDelete,
} = useDeleteConfirmationPopup();

/**
 * [Claude] Checkboxes can select any schedule, but only drafts can be deleted:
 * bulk delete removes the drafts only, and the popup says how many of the selected go.
 */
const deleteMessage = ref('');

const askDeleteSelected = () => {
	const deletable = selected.value.filter(
		(schedule: WfmWorkingSchedule) =>
			schedule.state === WfmWorkingScheduleState.WorkingScheduleStateDraft,
	);
	deleteMessage.value =
		deletable.length === selected.value.length
			? ''
			: t('schedules.deleteConfirmationText', {
					deletable: deletable.length,
					selected: selected.value.length,
				});
	askDeleteConfirmation({
		deleted: deletable,
		callback: () => deleteEls(deletable),
	});
};

const path = computed(() => [
	{
		name: t('wfm'),
		route: '/start-page',
	},
	{
		name: t('startPage.schedules.name'),
	},
]);

/* [Claude] ---------------------------------------------- Create / Edit dialog */

const isPopupShown = ref(false);
const isSaving = ref(false);
const editedSchedule = ref<WfmWorkingSchedule | null>(null);

// [Claude] Edit reads the schedule first: the update needs its latest etag.
const openPopup = async (schedule?: WfmWorkingSchedule) => {
	editedSchedule.value = schedule
		? await WorkingSchedulesAPI.get({
				itemId: schedule.id as string,
			})
		: null;
	isPopupShown.value = true;
};

const create = async (schedule: WfmWorkingSchedule) => {
	const { id } = await WorkingSchedulesAPI.add({
		itemInstance: schedule,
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
const update = async (schedule: WfmWorkingSchedule) => {
	const itemId = schedule.id as string;
	const { etag } =
		schedule.state === WfmWorkingScheduleState.WorkingScheduleStateDraft
			? await WorkingSchedulesAPI.update({
					itemId,
					itemInstance: schedule,
				})
			: schedule;
	if (
		schedule.blockOutsideActivity !== editedSchedule.value?.blockOutsideActivity
	) {
		await WorkingSchedulesAPI.updateBlockOutsideActivity({
			itemId,
			blockOutsideActivity: !!schedule.blockOutsideActivity,
			etag: etag as string,
		});
	}
	isPopupShown.value = false;
	return loadDataList();
};

const save = async (schedule: WfmWorkingSchedule) => {
	isSaving.value = true;
	try {
		await (editedSchedule.value ? update(schedule) : create(schedule));
	} finally {
		isSaving.value = false;
	}
};

const {
	showEmpty,
	image: imageEmpty,
	text: textEmpty,
	primaryActionText: primaryActionTextEmpty,
} = useTableEmpty({
	dataList,
	error,
	filters: computed(() => filtersManager.value.getAllValues()),
	isLoading,
});
</script>

<style scoped>
.table-title {
  justify-content: flex-end;
}
</style>
