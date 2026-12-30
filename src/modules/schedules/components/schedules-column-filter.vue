<template>
  <column-filter
    :filters-manager="filtersManager"
    :form-view="formView"
    :has-read-access="hasReadAccess"
    :header="header"
    :hide="hide"
    @add:filter="addFilter"
    @delete:filter="deleteFilter"
    @update:filter="updateFilter"
  />
</template>

<script lang="ts" setup>
import { ColumnFilterComponent as ColumnFilter } from '@webitel/ui-datalist/filters';
import type { WtTableHeader } from '@webitel/ui-sdk/src/components/wt-table/types/WtTable';
import { storeToRefs } from 'pinia';

import { useUserinfoStore } from '../../userinfo/store/userinfoStore';
import { useSchedulesDatalistStore } from '../stores/datalist/schedulesDatalistStore';

defineProps<{
	header: WtTableHeader;
	formView?: boolean;
	hide?: () => void;
}>();

const { hasReadAccess } = useUserinfoStore();

const tableStore = useSchedulesDatalistStore();
const { filtersManager } = storeToRefs(tableStore);
const { addFilter, updateFilter, deleteFilter } = tableStore;
</script>
