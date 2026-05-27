import { createContext } from 'svelte';
import type { RemoteQueryUpdate } from '@sveltejs/kit';
import {
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type ColumnDef,
	type PaginationState,
	type RowData,
	type SortingState,
	type Table
} from '@tanstack/table-core';
import { createSearchParamsSchema, useSearchParams } from 'runed/kit';
import { createSvelteTable } from '$lib/components/ui/data-table';

// -----
// TYPES
// -----

type DataTableRow = RowData & {
	id: string;
};

type DataTableRemote<TData extends DataTableRow> = {
	current: TData[] | null | undefined;
	withOverride: (update: (current: TData[]) => TData[]) => () => void;
};

type DataTableFilterConfig<TData extends DataTableRow> = {
	fields: Extract<keyof TData, string>[];
	placeholder?: string;
};

type DataTableSortConfig<TData extends DataTableRow> = {
	fields: Extract<keyof TData, string>[];
};

type DataTableMutationResult = Promise<unknown> & {
	updates: (...updates: RemoteQueryUpdate[]) => Promise<unknown>;
};

type DataTableFavoriteConfig<TData extends DataTableRow> = {
	update: (params: { id: string; row: TData; isFavorite: boolean }) => DataTableMutationResult;
	getValue?: (row: TData) => boolean;
	setValue?: (row: TData, isFavorite: boolean) => TData;
	addLabel?: string;
	removeLabel?: string;
};

type DataTablePaginationConfig = {
	pageSizeOptions?: number[];
	itemLabel?: string;
	pageSizeLabel?: string;
};

type GlobalFilterState = string;

export type DataTableStateConfig<TData extends DataTableRow> = {
	remote: DataTableRemote<TData>;
	columns: ColumnDef<TData>[];
	filter?: DataTableFilterConfig<TData>;
	sort?: DataTableSortConfig<TData>;
	favorite?: DataTableFavoriteConfig<TData>;
	pagination?: DataTablePaginationConfig;
	emptyMessage?: string;
};

type ColumnWithId<TData extends DataTableRow> = ColumnDef<TData> & {
	id?: string;
	accessorKey?: string;
};

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50];
const DATA_TABLE_SEARCH_PARAMS_SCHEMA = createSearchParamsSchema({
	pagina: { type: 'number', default: 1 },
	porPagina: { type: 'number', default: DEFAULT_PAGE_SIZE_OPTIONS[0] }
});

// -----
// UTILS
// -----

function getColumnId<TData extends DataTableRow>(column: ColumnDef<TData>) {
	const columnWithId = column as ColumnWithId<TData>;

	return columnWithId.id ?? columnWithId.accessorKey;
}

function getDefaultFavoriteValue<TData extends DataTableRow>(row: TData) {
	return 'isFavorite' in row && row.isFavorite === true;
}

function setDefaultFavoriteValue<TData extends DataTableRow>(row: TData, isFavorite: boolean) {
	return { ...row, isFavorite } as TData;
}

// -----
// STATE
// -----

class DataTableState<TData extends DataTableRow> {
	readonly remote: DataTableRemote<TData>;
	readonly columns: ColumnDef<TData>[];
	readonly filter: DataTableFilterConfig<TData> | null;
	readonly sort: DataTableSortConfig<TData> | null;
	readonly favorite: DataTableFavoriteConfig<TData> | null;
	readonly paginationConfig: DataTablePaginationConfig | null;
	readonly pageSizeOptions: number[];
	readonly searchParams: ReturnType<
		typeof useSearchParams<typeof DATA_TABLE_SEARCH_PARAMS_SCHEMA>
	> | null;
	readonly emptyMessage: string;
	readonly table: Table<TData>;

	globalFilter = $state<GlobalFilterState>('');
	sorting = $state<SortingState>([]);

	// Normalize the remote shape into the plain array TanStack expects.
	// Keeping this named makes the class read in table terms instead of remote-query terms.
	data = $derived.by(() => this.remote.current ?? []);
	pagination = $derived.by<PaginationState>(() => ({
		pageIndex: Math.max(0, (this.searchParams?.pagina ?? 1) - 1),
		pageSize: this.getValidPageSize(this.searchParams?.porPagina)
	}));

	constructor(config: DataTableStateConfig<TData>) {
		this.remote = config.remote;
		this.filter = config.filter ?? null;
		this.sort = config.sort ?? null;
		this.favorite = config.favorite ?? null;
		this.paginationConfig = config.pagination ?? null;
		this.pageSizeOptions = this.paginationConfig?.pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS;
		this.searchParams = this.paginationConfig
			? useSearchParams(DATA_TABLE_SEARCH_PARAMS_SCHEMA, { pushHistory: false, noScroll: true })
			: null;
		this.columns = config.columns.map((column) => {
			const columnId = getColumnId(column);

			return {
				...column,
				enableSorting: columnId
					? (this.sort?.fields.includes(columnId as Extract<keyof TData, string>) ?? false)
					: false
			};
		});

		this.emptyMessage = config.emptyMessage ?? 'No hay resultados.';

		// The getter inside createSvelteTable has its own `this` context.
		// Capture the class instance through an arrow function so the table always reads the latest data.
		const getData = () => this.data;
		const getGlobalFilter = () => this.globalFilter;
		const getSorting = () => this.sorting;
		const getPagination = () => this.pagination;

		this.table = createSvelteTable({
			// DATA
			get data() {
				return getData();
			},
			columns: this.columns,

			// PLUGINS
			getCoreRowModel: getCoreRowModel(),
			getFilteredRowModel: getFilteredRowModel(),
			getSortedRowModel: getSortedRowModel(),
			...(this.paginationConfig ? { getPaginationRowModel: getPaginationRowModel() } : {}),

			// FILTERING
			globalFilterFn: 'includesString',
			getColumnCanGlobalFilter: (column) =>
				this.filter?.fields.includes(column.id as Extract<keyof TData, string>) ?? false,
			onGlobalFilterChange: (updater) => {
				if (updater instanceof Function) this.globalFilter = updater(this.globalFilter);
				else this.globalFilter = updater;
				this.resetPage();
			},

			// SORTING
			enableMultiSort: false,
			onSortingChange: (updater) => {
				if (updater instanceof Function) this.sorting = updater(this.sorting);
				else this.sorting = updater;
				this.resetPage();
			},

			// PAGINATION
			// Keep URL-owned pagination stable across the initial remote data load.
			// Filtering and sorting reset explicitly through their handlers above.
			autoResetPageIndex: false,
			onPaginationChange: (updater) => {
				const nextPagination = updater instanceof Function ? updater(this.pagination) : updater;
				this.setPageIndex(nextPagination.pageIndex);
				this.setPageSize(nextPagination.pageSize, { resetPage: false });
			},

			// STATE
			state: {
				get globalFilter() {
					return getGlobalFilter();
				},
				get sorting() {
					return getSorting();
				},
				get pagination() {
					return getPagination();
				}
			},

			// INTERNAL
			getRowId: (row) => row.id
		});

		// Clamp impossible URL pages after remote data is available.
		// Before data loads TanStack only sees one empty page, so clamping earlier would
		// incorrectly rewrite valid URLs like `?pagina=2` back to page 1 on refresh.
		$effect(() => {
			if (!this.paginationConfig || !this.remote.current) return;

			const pageCount = this.pageCount;
			const currentPage = this.pagination.pageIndex + 1;
			if (currentPage > pageCount) this.setPage(pageCount);
		});
	}

	get filterPlaceholder() {
		return this.filter?.placeholder ?? 'Filtrar...';
	}

	get filterValue() {
		return this.globalFilter;
	}

	setFilterValue(value: GlobalFilterState) {
		if (!this.filter) return;

		this.table.setGlobalFilter(value);
	}

	get hasPagination() {
		return Boolean(this.paginationConfig);
	}

	get paginationItemLabel() {
		return this.paginationConfig?.itemLabel ?? 'resultado(s)';
	}

	get paginationPageSizeLabel() {
		return this.paginationConfig?.pageSizeLabel ?? `${this.paginationItemLabel} por página`;
	}

	get page() {
		return this.pagination.pageIndex + 1;
	}

	get pageCount() {
		return Math.max(1, this.table.getPageCount());
	}

	get rowCount() {
		return this.table.getPrePaginationRowModel().rows.length;
	}

	get visibleRowCount() {
		return this.table.getRowModel().rows.length;
	}

	getValidPageSize(pageSize = this.pageSizeOptions[0]) {
		return this.pageSizeOptions.includes(pageSize) ? pageSize : this.pageSizeOptions[0];
	}

	setPage(page: number) {
		if (!this.searchParams) return;

		this.searchParams.pagina = Math.max(1, page);
	}

	setPageIndex(pageIndex: number) {
		this.setPage(pageIndex + 1);
	}

	setPageSize(pageSize: number, options: { resetPage?: boolean } = {}) {
		if (!this.searchParams) return;

		this.searchParams.porPagina = this.getValidPageSize(pageSize);
		if (options.resetPage ?? true) this.resetPage();
	}

	resetPage() {
		this.setPage(1);
	}

	withOverride(update: (current: TData[]) => TData[]) {
		return this.remote.withOverride((current) => update(current ?? []));
	}

	get favoriteAddLabel() {
		return this.favorite?.addLabel ?? 'Marcar como favorito';
	}

	get favoriteRemoveLabel() {
		return this.favorite?.removeLabel ?? 'Quitar de favoritos';
	}

	getFavoriteValue(row: TData) {
		return this.favorite?.getValue?.(row) ?? getDefaultFavoriteValue(row);
	}

	setFavoriteValue(row: TData, isFavorite: boolean) {
		return this.favorite?.setValue?.(row, isFavorite) ?? setDefaultFavoriteValue(row, isFavorite);
	}

	async toggleFavorite(row: TData) {
		if (!this.favorite) return;

		const nextFavorite = !this.getFavoriteValue(row);

		await this.favorite
			.update({ id: row.id, row, isFavorite: nextFavorite })
			.updates(
				this.withOverride((rows) =>
					rows.map((currentRow) =>
						currentRow.id === row.id ? this.setFavoriteValue(currentRow, nextFavorite) : currentRow
					)
				)
			);
	}
}

// -------
// CONTEXT
// -------

const [getDataTableContext, setDataTableContext] = createContext<DataTableState<DataTableRow>>();

// -------
// PUBLIC API
// ----------

export function setupDataTable<TData extends DataTableRow>(config: DataTableStateConfig<TData>) {
	// Svelte contexts are created once, so the tuple uses the base row shape.
	// Cast at the boundary to keep each table setup strongly typed for its own row model.
	return setDataTableContext(new DataTableState(config) as unknown as DataTableState<DataTableRow>);
}

export function getDataTable<TData extends DataTableRow>() {
	// Consumers choose the row type that matches the setup function used above them.
	return getDataTableContext() as unknown as DataTableState<TData>;
}
