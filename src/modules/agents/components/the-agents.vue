<template>
  <wt-page-wrapper
    :actions-panel="isFiltersPanel"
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

    <template #actions-panel>
      <agents-filters-panel @hide="isFiltersPanel = false" />
    </template>

    <template #main>
      <section class="the-agents__content">
        <header class="table-title">
          <wt-tabs
            :current="tab"
            :tabs="[tab]"
          />
          <wt-action-bar
            :include="[IconAction.ADD, IconAction.FILTERS, IconAction.REFRESH]"
            :disabled:add="!selectedIds.length"
            @click:add="isAbsencesPopupOpen = true"
            @click:refresh="refresh"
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
            <template #filters>
              <wt-badge :hidden="!hasFilters">
                <wt-icon-action
                  :action="IconAction.FILTERS"
                  @click="isFiltersPanel = !isFiltersPanel"
                />
              </wt-badge>
            </template>
          </wt-action-bar>
        </header>

        <wt-empty
          v-show="showEmpty"
          :image="imageEmpty"
          :text="textEmpty"
        />

        <wt-scheduler
          v-show="!showEmpty"
          v-model:date="date"
          v-model:selected-ids="selectedIds"
          :agents="agents"
          :total="total"
          :next="next"
          :loading="isLoading"
          :views="[SchedulerView.Week, SchedulerView.Month]"
          :can-delete-absence="hasDeleteAccess"
          @load-more="appendToDataList"
          @change="changePeriod"
          @save-absence="saveAbsence"
          @delete-absence="deleteAbsence"
        />
      </section>

      <agents-absences-popup
        v-if="isAbsencesPopupOpen"
        :agents="selectedAgents"
        @close="isAbsencesPopupOpen = false"
        @saved="onAbsenceSaved"
      />
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import {
	AgentAbsenceAPI,
	type AgentAbsenceListAggs,
} from '@webitel/api-services/api';
import type {
	WfmAgentAbsences,
	WfmDateRange,
} from '@webitel/api-services/gen/models';
import { getToday, getUserTimeZone } from '@webitel/api-services/utils';
import { DynamicFilterSearchComponent as DynamicFilterSearch } from '@webitel/ui-datalist/filters';
import { WtEmpty } from '@webitel/ui-sdk/components';
import { useClose } from '@webitel/ui-sdk/composables';
import { IconAction, WfmSections, WtObject } from '@webitel/ui-sdk/enums';
import {
	type SchedulerAbsenceChange,
	type SchedulerCellSelection,
	SchedulerView,
	WtScheduler,
} from '@webitel/ui-sdk/modules/Scheduler';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { isEqual } from 'lodash-es';
import { storeToRefs } from 'pinia';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { useUserAccessControl } from '../../../app/composables/useUserAccessControl';
import { RouteNames } from '../../../app/router/_internals/RouteNames.enum';
import { toAgentSchedule } from '../scripts/toAgentSchedule';
import { useAgentAbsencesStore } from '../stores/agentAbsencesStore';
import AgentsAbsencesPopup from './agents-absences-popup/agents-absences-popup.vue';
import AgentsFiltersPanel from './agents-filters-panel.vue';

const { t } = useI18n();
const { close } = useClose(RouteNames.StartPage);

/** [Claude] Without Delete on agent absences the bin of the Absence popover is inactive. */
const { hasDeleteAccess } = useUserAccessControl(WtObject.AgentAbsence);

const agentAbsencesStore = useAgentAbsencesStore();
const {
	dataList,
	aggs,
	next,
	error,
	isLoading,
	filtersManager,
	isFiltersRestoring,
} = storeToRefs(agentAbsencesStore);
const {
	initialize,
	hasFilter,
	addFilter,
	updateFilter,
	deleteFilter,
	appendToDataList,
	updatePage,
	loadDataList,
} = agentAbsencesStore;

/** [Claude] The store's agents with absences as the days of `wt-scheduler`. */
const agents = computed(() =>
	(dataList.value as WfmAgentAbsences[]).map(toAgentSchedule),
);

/** [Claude] Agents that match the filters, on all pages: the search answers it beside the agents (`aggs`). */
const total = computed(
	() => (aggs.value as AgentAbsenceListAggs | undefined)?.total,
);

/** [Claude] Today in the user's time zone, as the scheduler shows it on this page (no calendar here). */
const date = ref(getToday(getUserTimeZone()));

/** [Claude] The ids of the agents checked in the scheduler, for the bulk actions. */
const selectedIds = ref<string[]>([]);

/** [Claude] The checked agents, for the Add absence modal: the selection keeps only loaded agents, so the list has them all. */
const selectedAgents = computed(() =>
	(dataList.value as WfmAgentAbsences[])
		.map(({ agent }) => agent)
		.filter((agent) => selectedIds.value.includes(String(agent?.id))),
);

const isAbsencesPopupOpen = ref(false);

/**
 * [Claude] A reload from page 1 keeps only the first page: unloaded agents leave the selection, so its count matches the modal.
 * Not the store's `selected`: it compares whole rows, and a row changes with the period's absences.
 */
watch(dataList, (list) => {
	selectedIds.value = selectedIds.value.filter((id) =>
		(list as WfmAgentAbsences[]).some(({ agent }) => String(agent?.id) === id),
	);
});

/**
 * [Claude] The scheduler's shown days, also on its first render: the `date` filter (`date.from`, `date.to`).
 * The very first one loads the agents, so the search never goes without a period; later ones reload them from page 1.
 * The store is not reset on leaving (its reset would reload without a period), so on a later visit the `date` filter is
 * already there, and the first period of that visit only reloads the agents through the store's filters watcher.
 */
const changePeriod = (value: WfmDateRange) => {
	const isFirstPeriod = !hasFilter('date');
	addFilter({
		name: 'date',
		value,
	});
	if (isFirstPeriod) {
		initialize();
	}
};

const isFiltersPanel = ref(false);

/** [Claude] The filters chosen in the panel and the search: all but `date`, the shown period, which is always there. */
const chosenFilters = computed(() =>
	filtersManager.value.getAllValues({
		exclude: [
			'date',
		],
	}),
);

/** [Claude] The badge of the filters icon: the panel's filters, not the search. */
const hasFilters = computed(() =>
	Object.keys(chosenFilters.value).some((name) => name !== 'search'),
);

/*
 * [Claude] Other filters → another list: the selection drops the agents it may no longer show, as tables do on reload.
 * `chosenFilters` is a new object on any filter change, `date` too, so it compares the values: a new period keeps the selection.
 */
watch(chosenFilters, (value, oldValue) => {
	if (!isEqual(value, oldValue)) {
		selectedIds.value = [];
	}
});

/**
 * [Claude] No agent matches the chosen filters or the search: the placeholder instead of the scheduler (agents come for any period, so only they empty it).
 * With a search its own text, else the default one of the filters.
 */
const {
	showEmpty,
	image: imageEmpty,
	text: textEmpty,
} = useTableEmpty(
	{
		dataList,
		error,
		filters: chosenFilters,
		isLoading,
	},
	() =>
		chosenFilters.value.search
			? {
					text: {
						filters: t('agents.emptyResult'),
					},
				}
			: {},
);

const refresh = () => {
	updatePage(1);
	loadDataList();
};

/** [Claude] After SAVE the modal closes, the calendar reloads and the selection is dropped. */
const onAbsenceSaved = () => {
	isAbsencesPopupOpen.value = false;
	selectedIds.value = [];
	refresh();
};

/**
 * [Claude] SAVE in the Absence popover writes the type over the period for that agent, by the rules of Add absence
 * (another type is replaced). A refusal is notified by the API; the calendar reloads only after a save.
 */
const saveAbsence = async (
	{ agent }: SchedulerCellSelection,
	{ absence, date }: SchedulerAbsenceChange,
) => {
	await AgentAbsenceAPI.addBulk({
		items: [
			{
				typeId: absence,
				dateFrom: date.from,
				dateTo: date.to,
			},
		],
		agentIds: [
			String(agent.id),
		],
	});
	refresh();
};

/**
 * [Claude] The bin in the Absence popover deletes that agent's absence of that day at once, with no confirmation,
 * and the cell gets empty. A refusal is notified by the API; the calendar reloads only after a delete.
 */
const deleteAbsence = async ({ agent, day }: SchedulerCellSelection) => {
	await AgentAbsenceAPI.delete({
		id: day.absenceId,
		agentId: agent.id,
	});
	refresh();
};

/** [Claude] The page's only tab, per Figma. */
const tab = computed(() => ({
	text: t(`startPage.${WfmSections.Agents}.name`),
	value: WfmSections.Agents,
}));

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
