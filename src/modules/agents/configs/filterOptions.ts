import {
	createFilterConfig,
	type FilterConfigDefinition,
	FilterOption,
} from '@webitel/ui-datalist/filters';

/** [Claude] The filters of the Agents page (US_02.03): chips, each a multiselect. */
export const filtersOptions: FilterConfigDefinition[] = [
	createFilterConfig({
		name: FilterOption.Team,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Supervisor,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Skill,
		showFilterName: true,
	}),
];
