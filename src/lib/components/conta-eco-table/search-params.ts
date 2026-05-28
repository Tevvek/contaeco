import { createSearchParamsSchema, type SchemaTypeConfig } from 'runed/kit';
import type { DataTableFeaturesConfig, DataTableRow } from './types';

export type DataTableSearchParamsConfig = {
	filter?: { queryParam?: string };
	selectFilters?: readonly { queryParam?: string }[];
	pagination?: unknown;
};

export const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50];
export const PAGE_SEARCH_PARAM = 'pagina';
export const PAGE_SIZE_SEARCH_PARAM = 'porPagina';

const DATA_TABLE_PAGINATION_SEARCH_PARAMS = [PAGE_SEARCH_PARAM, PAGE_SIZE_SEARCH_PARAM] as const;

export function getDataTableSearchParamKeys(config: DataTableSearchParamsConfig) {
	return [
		...(config.filter?.queryParam ? [config.filter.queryParam] : []),
		...(config.selectFilters?.flatMap(({ queryParam }) => (queryParam ? [queryParam] : [])) ?? []),
		...(config.pagination ? DATA_TABLE_PAGINATION_SEARCH_PARAMS : [])
	];
}

export function getDataTableInitialSearchParams(url: URL, config: DataTableSearchParamsConfig) {
	return Object.fromEntries(
		getDataTableSearchParamKeys(config).map((key) => [key, url.searchParams.get(key) ?? undefined])
	);
}

export function getDataTableSearchParamsSchema<TData extends DataTableRow>(
	features: DataTableFeaturesConfig<TData> | undefined,
	pageSizeOptions: number[]
) {
	const schema: Record<string, SchemaTypeConfig> = {};

	if (features?.pagination) {
		schema[PAGE_SEARCH_PARAM] = { type: 'number', default: 1 };
		schema[PAGE_SIZE_SEARCH_PARAM] = { type: 'number', default: pageSizeOptions[0] };
	}

	if (features?.filter?.queryParam) {
		schema[features.filter.queryParam] = { type: 'string', default: '' };
	}

	for (const filter of features?.selectFilters ?? []) {
		if (filter.queryParam) schema[filter.queryParam] = { type: 'string', default: '' };
	}

	return createSearchParamsSchema(schema);
}

export function hasDataTableSearchParams<TData extends DataTableRow>(
	features: DataTableFeaturesConfig<TData> | undefined
) {
	return Boolean(
		features?.pagination ||
		features?.filter?.queryParam ||
		features?.selectFilters?.some(({ queryParam }) => queryParam)
	);
}
