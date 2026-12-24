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

/** [Claude] Clears the chosen filters; the `date` filter is the shown period, so it stays. */
const resetFilters = () => {
	filtersManager.value.reset({
		exclude: [
			'date',
		],
	});
};
</script>
