<template>
  <table-filters-panel
    :filters-manager="filtersManager"
    :filter-options="filtersOptions"
    :has-read-access="hasReadAccess"
    @filter:add="addFilter"
    @filter:update="updateFilter"
    @filter:delete="deleteFilter"
    @filter:reset-all="resetFilters"
    @hide="emit('hide')"
  />
</template>

<script setup lang="ts">
import { TableFiltersPanelComponent as TableFiltersPanel } from '@webitel/ui-datalist/filters';
import { storeToRefs } from 'pinia';

import { useUserinfoStore } from '../../userinfo/store/userinfoStore';
import { filtersOptions } from '../configs/filterOptions';
import { useAgentAbsencesStore } from '../stores/agentAbsencesStore';

const emit = defineEmits<{
	hide: [];
}>();

const { hasReadAccess } = useUserinfoStore();

const agentAbsencesStore = useAgentAbsencesStore();
const { filtersManager } = storeToRefs(agentAbsencesStore);
const { addFilter, updateFilter, deleteFilter } = agentAbsencesStore;

/** [Claude] Clears the panel's filters; `date` (the shown period) and `search` (the header's search bar) are not in the panel, so they stay. */
const resetFilters = () => {
	filtersManager.value.reset({
		exclude: [
			'date',
			'search',
		],
	});
};
</script>
