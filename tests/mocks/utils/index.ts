import { HttpResponse } from 'msw';

const getSortValue = (value: unknown) =>
	value && typeof value === 'object' && 'name' in value ? value.name : value;

export const sortItems = <T extends object>(
	items: T[],
	sort?: string | null,
) => {
	if (!sort) return items;
	const direction = sort.startsWith('-') ? -1 : 1;
	const key = sort.replace(/^[+-]/, '');
	return [
		...items,
	].sort((a, b) => {
		const aValue = getSortValue(a[key as keyof T]) ?? '';
		const bValue = getSortValue(b[key as keyof T]) ?? '';
		if (aValue === bValue) return 0;
		return aValue > bValue ? direction : -direction;
	});
};

export const paginateItems = <T>(
	items: T[],
	{
		page,
		size,
	}: {
		page: number;
		size: number;
	},
) => {
	const start = (page - 1) * size;
	return {
		items: items.slice(start, start + size),
		next: items.length > start + size,
	};
};

export const isOneOf = (value: unknown, values: string[]) =>
	!values.length || values.includes(String(value));

/** [Claude] `q` of the Webitel search: `*` is any characters, the rest is a prefix. */
export const matchesSearch = (value: unknown, q: string | null) => {
	if (!q) return true;
	const pattern = q
		.split('*')
		.map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
		.join('.*');
	return new RegExp(`^${pattern}`, 'i').test(String(value ?? ''));
};

/** [Claude] An error in the shape the Webitel gateway sends: `id` is the error id of the contract. */
export const errorResponse = (status: number, id: string, detail: string) =>
	HttpResponse.json(
		{
			id,
			code: status,
			detail,
		},
		{
			status,
		},
	);

/** [Claude] How long a mocked page of agents takes, ms: enough to see the next page come on scroll. */
export const PAGE_DELAY = 800;
