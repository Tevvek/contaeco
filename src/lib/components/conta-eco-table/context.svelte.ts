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
	type Table,
	type VisibilityState
} from '@tanstack/table-core';
import { createSearchParamsSchema, useSearchParams } from 'runed/kit';
import { createSvelteTable } from '$lib/components/ui/data-table';

// -----
// TYPES
// -----

type DataTableRow = RowData & {
	id: string;
};

type DataTableQuery<TData extends DataTableRow> = {
	current: TData[] | null | undefined;
	withOverride: (update: (current: TData[]) => TData[]) => () => void;
};

type DataTableFilterConfig<TData extends DataTableRow> = {
	fields: readonly Extract<keyof TData, string>[];
	placeholder?: string;
};

type DataTableSortConfig<TData extends DataTableRow> = {
	fields: readonly Extract<keyof TData, string>[];
};

type DataTableColumnVisibilityQuery = {
	current: string[] | null | undefined;
};

type DataTableColumnVisibilityItem<ColumnId extends string> = {
	id: ColumnId;
	label: string;
};

type DataTableColumnVisibilityConfig<
	TData extends DataTableRow,
	ColumnId extends Extract<keyof TData, string> = Extract<keyof TData, string>
> = {
	columns: readonly DataTableColumnVisibilityItem<ColumnId>[];
	required?: readonly ColumnId[];
	query?: DataTableColumnVisibilityQuery;
	command?: (visibleColumnIds: ColumnId[]) => Promise<unknown>;
	showControls?: boolean;
	triggerLabel?: string;
	menuLabel?: string;
};

type DataTableMutationResult = Promise<unknown> & {
	updates: (...updates: RemoteQueryUpdate[]) => Promise<unknown>;
};

type DataTableFavoriteConfig<TData extends DataTableRow> = {
	command: (params: { id: string; isFavorite: boolean }) => DataTableMutationResult;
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

export type DataTableStateConfig<
	TData extends DataTableRow,
	ColumnId extends Extract<keyof TData, string> = Extract<keyof TData, string>
> = {
	query: DataTableQuery<TData>;
	columns: ColumnDef<TData>[];
	filter?: DataTableFilterConfig<TData>;
	sort?: DataTableSortConfig<TData>;
	columnVisibility?: DataTableColumnVisibilityConfig<TData, ColumnId>;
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

class DataTableState<
	TData extends DataTableRow,
	ColumnId extends Extract<keyof TData, string> = Extract<keyof TData, string>
> {
	readonly query: DataTableQuery<TData>;
	readonly columns: ColumnDef<TData>[];
	readonly filter: DataTableFilterConfig<TData> | null;
	readonly sort: DataTableSortConfig<TData> | null;
	readonly columnVisibilityConfig: DataTableColumnVisibilityConfig<TData, ColumnId> | null;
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
	localVisibleColumnIds = $state<ColumnId[] | null>(null);

	// Normalize the query shape into the plain array TanStack expects.
	// Keeping this named makes the class read in table terms instead of query terms.
	data = $derived.by(() => this.query.current ?? []);
	pagination = $derived.by<PaginationState>(() => ({
		pageIndex: Math.max(0, (this.searchParams?.pagina ?? 1) - 1),
		pageSize: this.getValidPageSize(this.searchParams?.porPagina)
	}));
	columnVisibility = $derived.by<VisibilityState>(() => {
		if (!this.columnVisibilityConfig) return {};

		const visibleColumnIds = new Set(this.visibleColumnIds);
		return Object.fromEntries(
			this.columnVisibilityConfig.columns.map(({ id }) => [
				id,
				this.isRequiredColumn(id) || visibleColumnIds.has(id)
			])
		);
	});

	constructor(config: DataTableStateConfig<TData, ColumnId>) {
		this.query = config.query;
		this.filter = config.filter ?? null;
		this.sort = config.sort ?? null;
		this.columnVisibilityConfig = config.columnVisibility ?? null;
		this.favorite = config.favorite ?? null;
		this.paginationConfig = config.pagination ?? null;
		this.pageSizeOptions = this.paginationConfig?.pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS;
		this.searchParams = this.paginationConfig
			? useSearchParams(DATA_TABLE_SEARCH_PARAMS_SCHEMA, { pushHistory: false, noScroll: true })
			: null;
		this.columns = config.columns.map((column) => {
			const columnId = getColumnId(column);

			const columnKey = columnId as Extract<keyof TData, string> | undefined;

			return {
				...column,
				enableHiding: columnKey ? this.canHideColumn(columnKey) : false,
				enableSorting: columnKey ? (this.sort?.fields.includes(columnKey) ?? false) : false
			};
		});

		this.emptyMessage = config.emptyMessage ?? 'No hay resultados.';

		// The getter inside createSvelteTable has its own `this` context.
		// Capture the class instance through an arrow function so the table always reads the latest data.
		const getData = () => this.data;
		const getGlobalFilter = () => this.globalFilter;
		const getSorting = () => this.sorting;
		const getPagination = () => this.pagination;
		const getColumnVisibility = () => this.columnVisibility;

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

			// COLUMN VISIBILITY
			enableHiding: Boolean(this.columnVisibilityConfig),

			// SORTING
			enableMultiSort: false,
			onSortingChange: (updater) => {
				if (updater instanceof Function) this.sorting = updater(this.sorting);
				else this.sorting = updater;
				this.resetPage();
			},

			// PAGINATION
			// Keep URL-owned pagination stable across the initial query data load.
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
				},
				get columnVisibility() {
					return getColumnVisibility();
				}
			},

			// INTERNAL
			getRowId: (row) => row.id
		});

		// Clamp impossible URL pages after query data is available.
		// Before data loads TanStack only sees one empty page, so clamping earlier would
		// incorrectly rewrite valid URLs like `?pagina=2` back to page 1 on refresh.
		$effect(() => {
			if (!this.paginationConfig || !this.query.current) return;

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

	get hasToolbar() {
		return Boolean(this.filter || this.hasColumnVisibilityControls);
	}

	setFilterValue(value: GlobalFilterState) {
		if (!this.filter) return;

		this.table.setGlobalFilter(value);
	}

	get hasColumnVisibilityControls() {
		return Boolean(
			this.columnVisibilityConfig && this.columnVisibilityConfig.showControls !== false
		);
	}

	get columnVisibilityTriggerLabel() {
		return this.columnVisibilityConfig?.triggerLabel ?? 'Columnas';
	}

	get columnVisibilityMenuLabel() {
		return this.columnVisibilityConfig?.menuLabel ?? 'Mostrar columnas';
	}

	get columnVisibilityItems() {
		return this.columnVisibilityConfig?.columns ?? [];
	}

	get configuredColumnIds() {
		return this.columnVisibilityConfig?.columns.map(({ id }) => id) ?? [];
	}

	get requiredColumnIds() {
		return this.columnVisibilityConfig?.required ?? [];
	}

	get visibleColumnIds() {
		const remoteColumnIds = this.columnVisibilityConfig?.query?.current as
			| ColumnId[]
			| null
			| undefined;

		return this.localVisibleColumnIds ?? remoteColumnIds ?? this.configuredColumnIds;
	}

	isRequiredColumn(columnId: Extract<keyof TData, string>) {
		return this.requiredColumnIds.includes(columnId as ColumnId);
	}

	canHideColumn(columnId: Extract<keyof TData, string>) {
		return (
			this.configuredColumnIds.includes(columnId as ColumnId) && !this.isRequiredColumn(columnId)
		);
	}

	isColumnVisible(columnId: ColumnId) {
		return this.columnVisibility[columnId] ?? true;
	}

	async setColumnVisible(columnId: ColumnId, visible: boolean) {
		if (!this.columnVisibilityConfig || this.isRequiredColumn(columnId)) return;

		const previousColumnIds = this.localVisibleColumnIds;
		const nextColumnIds = this.configuredColumnIds.filter(
			(id) =>
				this.isRequiredColumn(id) ||
				(id === columnId ? visible : this.visibleColumnIds.includes(id))
		);

		this.localVisibleColumnIds = nextColumnIds;

		try {
			await this.columnVisibilityConfig.command?.(nextColumnIds);
		} catch (error) {
			this.localVisibleColumnIds = previousColumnIds;
			throw error;
		}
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
		return this.query.withOverride((current) => update(current ?? []));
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
			.command({ id: row.id, isFavorite: nextFavorite })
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

export function setupDataTable<
	TData extends DataTableRow,
	ColumnId extends Extract<keyof TData, string> = Extract<keyof TData, string>
>(config: DataTableStateConfig<TData, ColumnId>) {
	// Svelte contexts are created once, so the tuple uses the base row shape.
	// Cast at the boundary to keep each table setup strongly typed for its own row model.
	return setDataTableContext(new DataTableState(config) as unknown as DataTableState<DataTableRow>);
}

export function getDataTable<TData extends DataTableRow>() {
	// Consumers choose the row type that matches the setup function used above them.
	return getDataTableContext() as unknown as DataTableState<TData>;
}
