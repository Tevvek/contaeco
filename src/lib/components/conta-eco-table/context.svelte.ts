import { browser } from '$app/environment';
import { createContext } from 'svelte';
import {
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type ColumnDef,
	type ColumnFiltersState,
	type PaginationState,
	type SortingState,
	type Table,
	type VisibilityState
} from '@tanstack/table-core';
import { useSearchParams } from 'runed/kit';
import { createSvelteTable } from '$lib/components/ui/data-table';
import {
	DEFAULT_PAGE_SIZE_OPTIONS,
	getDataTableSearchParamsSchema,
	hasDataTableSearchParams,
	PAGE_SEARCH_PARAM,
	PAGE_SIZE_SEARCH_PARAM
} from './search-params';
import type {
	DataTableActionItem,
	DataTableActionsConfig,
	DataTableColumnVisibilityConfig,
	DataTableControlsConfig,
	DataTableFavoriteConfig,
	DataTableFilterConfig,
	DataTableInitialSearchParams,
	DataTablePaginationConfig,
	DataTableQuery,
	DataTableRow,
	DataTableSearchParams,
	DataTableSelectFilterConfig,
	DataTableSelectFilterValue,
	DataTableSortConfig,
	DataTableSorting,
	DataTableStateConfig,
	GlobalFilterState
} from './types';
import {
	getColumnId,
	getDefaultFavoriteValue,
	getSelectFilterOptionKey,
	setDefaultFavoriteValue
} from './utils';

const TABLE_HEADER_HEIGHT = 40;
const TABLE_ROW_HEIGHT = 49;

// -----
// STATE
// -----

class DataTableState<
	TData extends DataTableRow,
	ColumnId extends Extract<keyof TData, string> = Extract<keyof TData, string>,
	SortId extends Extract<keyof TData, string> = Extract<keyof TData, string>
> {
	readonly query: DataTableQuery<TData>;
	readonly columns: ColumnDef<TData>[];
	readonly controls: DataTableControlsConfig<TData> | null;
	readonly filter: DataTableFilterConfig<TData> | null;
	readonly selectFilters: readonly DataTableSelectFilterConfig<TData>[];
	readonly sortingConfig: DataTableSortConfig<TData, SortId> | null;
	readonly columnVisibilityConfig: DataTableColumnVisibilityConfig<TData, ColumnId> | null;
	readonly favorite: DataTableFavoriteConfig<TData> | null;
	readonly actions: DataTableActionsConfig<TData> | null;
	readonly paginationConfig: DataTablePaginationConfig | null;
	readonly pageSizeOptions: number[];
	readonly searchParams: DataTableSearchParams | null;
	readonly initialSearchParams: DataTableInitialSearchParams;
	readonly emptyMessage: string;
	readonly loadingMessage: string;
	readonly table: Table<TData>;

	globalFilter = $state<GlobalFilterState>('');
	// Local values are optimistic client-side overrides while persisted table preferences save.
	localSelectFilterValues = $state<Record<string, DataTableSelectFilterValue | undefined>>({});
	localSorting = $state<SortingState | null>(null);
	localVisibleColumnIds = $state<ColumnId[] | null>(null);
	openActionMenuRowId = $state<string | null>(null);
	contextMenu = $state<{ row: TData; x: number; y: number } | null>(null);

	// Normalize the query shape into the plain array TanStack expects.
	// Keeping this named makes the class read in table terms instead of query terms.
	data = $derived.by(() => this.query.current ?? []);
	pagination = $derived.by<PaginationState>(() => ({
		pageIndex: Math.max(0, (this.getSearchParamNumber(PAGE_SEARCH_PARAM, 1) ?? 1) - 1),
		pageSize: this.getValidPageSize(this.getSearchParamNumber(PAGE_SIZE_SEARCH_PARAM))
	}));
	columnFilters = $derived.by<ColumnFiltersState>(() =>
		this.selectFilters.flatMap((filter) => {
			const value = this.getSelectFilterOptionValue(filter);
			return value === undefined ? [] : [{ id: filter.field, value }];
		})
	);
	sorting = $derived.by<SortingState>(
		() => this.localSorting ?? this.getSortingState(this.savedSorting)
	);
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

	constructor(config: DataTableStateConfig<TData, ColumnId, SortId>) {
		this.query = config.query;
		this.controls = config.controls ?? null;
		this.filter = this.controls?.filter ?? null;
		this.selectFilters = this.controls?.selectFilters ?? [];
		this.sortingConfig = config.sorting ?? null;
		this.columnVisibilityConfig = config.columnVisibility ?? null;
		this.favorite = config.favorite ?? null;
		this.actions = config.actions ?? null;
		this.paginationConfig = this.controls?.pagination ?? null;
		this.pageSizeOptions = this.paginationConfig?.pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS;
		this.initialSearchParams = config.initialSearchParams ?? {};
		this.searchParams =
			browser && hasDataTableSearchParams(config.controls)
				? (useSearchParams(getDataTableSearchParamsSchema(config.controls, this.pageSizeOptions), {
						pushHistory: false,
						noScroll: true
					}) as unknown as DataTableSearchParams)
				: null;
		this.columns = config.columns.map((column) => {
			const columnId = getColumnId(column);

			const columnKey = columnId as Extract<keyof TData, string> | undefined;

			return {
				...column,
				enableHiding: column.enableHiding ?? (columnKey ? this.canHideColumn(columnKey) : false),
				enableSorting:
					column.enableSorting ??
					(columnKey ? (this.sortingConfig?.fields.includes(columnKey as SortId) ?? false) : false),
				filterFn: columnKey && this.isSelectFilterColumn(columnKey) ? 'equals' : column.filterFn
			};
		});

		this.emptyMessage = config.emptyMessage ?? 'No hay resultados.';
		this.loadingMessage = config.loadingMessage ?? 'Cargando datos...';

		// The getter inside createSvelteTable has its own `this` context.
		// Capture the class instance through an arrow function so the table always reads the latest data.
		const getData = () => this.data;
		const getGlobalFilter = () => this.filterValue;
		const getColumnFilters = () => this.columnFilters;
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

			// COLUMN FILTERING
			enableColumnFilters: this.selectFilters.length > 0,

			// COLUMN VISIBILITY
			enableHiding: Boolean(this.columnVisibilityConfig),

			// SORTING
			enableMultiSort: false,
			onSortingChange: (updater) => this.setSorting(updater),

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
				get columnFilters() {
					return getColumnFilters();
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
		if (this.filter?.queryParam) return this.getSearchParamString(this.filter.queryParam);

		return this.globalFilter;
	}

	get hasToolbar() {
		return Boolean(
			this.filter || this.selectFilters.length > 0 || this.hasColumnVisibilityControls
		);
	}

	get isDataReady() {
		return this.query.current !== undefined && this.query.current !== null;
	}

	get isColumnVisibilityReady() {
		return (
			!this.columnVisibilityConfig?.query || this.columnVisibilityConfig.query.current !== undefined
		);
	}

	get isColumnLayoutReady() {
		return this.isColumnVisibilityReady;
	}

	get isSortingReady() {
		return !this.sortingConfig?.query || this.sortingConfig.query.current !== undefined;
	}

	get isInitialLoading() {
		return !this.isColumnLayoutReady || !this.isSortingReady || !this.isDataReady;
	}

	get visibleColumnCount() {
		return this.table.getVisibleLeafColumns().length || 1;
	}

	get loadingRowCount() {
		return Math.min(this.pagination.pageSize, 10);
	}

	get loadingTableMinHeight() {
		// Reserve the same height as the rendered table: shadcn header is 40px and our rows are 49px.
		return TABLE_HEADER_HEIGHT + this.loadingRowCount * TABLE_ROW_HEIGHT;
	}

	setFilterValue(value: GlobalFilterState) {
		if (!this.filter) return;

		if (this.filter.queryParam) {
			this.setSearchParam(this.filter.queryParam, value);
			this.resetPage();
			return;
		}

		this.table.setGlobalFilter(value);
	}

	get savedSorting() {
		if (!this.sortingConfig) return null;
		if (this.sortingConfig.query?.current !== undefined) return this.sortingConfig.query.current;

		return null;
	}

	getSortingState(sorting: DataTableSorting<SortId> | undefined) {
		if (!sorting || !this.canSortColumn(sorting.id)) return [];

		return [{ id: sorting.id, desc: sorting.desc }];
	}

	getSavedSorting(sorting: SortingState): DataTableSorting<SortId> {
		const [sort] = sorting;
		if (!sort) return null;

		return { id: sort.id as SortId, desc: sort.desc };
	}

	canSortColumn(columnId: string) {
		return this.columns.some((column) => getColumnId(column) === columnId && column.enableSorting);
	}

	setSorting(updater: SortingState | ((currentSorting: SortingState) => SortingState)) {
		const previousSorting = this.localSorting;
		const nextSorting = updater instanceof Function ? updater(this.sorting) : updater;

		this.localSorting = nextSorting.slice(0, 1);
		this.resetPage();
		void this.saveSorting(previousSorting);
	}

	async saveSorting(previousSorting: SortingState | null) {
		if (!this.sortingConfig?.command) return;

		try {
			await this.sortingConfig.command(this.getSavedSorting(this.localSorting ?? []));
		} catch {
			this.localSorting = previousSorting;
		}
	}

	getSearchParamString(key: string) {
		return String(this.searchParams?.[key] ?? this.initialSearchParams[key] ?? '');
	}

	getSearchParamNumber(key: string, fallback?: number) {
		const value = this.searchParams?.[key];
		if (typeof value === 'number') return value;

		const initialValue = this.initialSearchParams[key];
		if (!initialValue) return fallback;

		const parsedValue = Number(initialValue);
		return Number.isFinite(parsedValue) ? parsedValue : fallback;
	}

	setSearchParam(key: string, value: string | number | boolean) {
		if (!this.searchParams) return;

		this.searchParams[key] = value;
	}

	isSelectFilterColumn(columnId: Extract<keyof TData, string>) {
		return this.selectFilters.some(({ field }) => field === columnId);
	}

	getSelectFilterValue(field: Extract<keyof TData, string>) {
		const filter = this.selectFilters.find((currentFilter) => currentFilter.field === field);
		if (!filter) return '';

		return this.getSelectFilterOptionKey(filter);
	}

	getSelectFilterOptionValue(filter: DataTableSelectFilterConfig<TData>) {
		const value = filter.queryParam
			? this.getSearchParamString(filter.queryParam)
			: this.localSelectFilterValues[filter.field];

		if (value === undefined || value === '') return undefined;

		return filter.options.find((option) => getSelectFilterOptionKey(option.value) === String(value))
			?.value;
	}

	getSelectFilterOptionKey(filter: DataTableSelectFilterConfig<TData>) {
		const value = this.getSelectFilterOptionValue(filter);

		return value === undefined ? '' : getSelectFilterOptionKey(value);
	}

	setSelectFilterValue(field: Extract<keyof TData, string>, value: string) {
		const filter = this.selectFilters.find((currentFilter) => currentFilter.field === field);
		if (!filter) return;

		if (filter.queryParam) {
			this.setSearchParam(filter.queryParam, value);
			this.resetPage();
			return;
		}

		if (!value) {
			this.localSelectFilterValues[field] = undefined;
			this.resetPage();
			return;
		}

		const option = filter.options.find(
			(currentOption) => getSelectFilterOptionKey(currentOption.value) === value
		);
		if (!option) return;

		this.localSelectFilterValues[field] = option.value;
		this.resetPage();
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

	get hasRowActions() {
		return Boolean(this.actions);
	}

	get isRowActionLayerOpen() {
		return Boolean(this.openActionMenuRowId || this.contextMenu);
	}

	get rowActionContextMenu() {
		return this.contextMenu;
	}

	getRowActionGroups(row: TData) {
		return this.actions?.getGroups(row) ?? [];
	}

	isRowActionMenuOpen(row: TData) {
		return this.openActionMenuRowId === row.id && !this.contextMenu;
	}

	isRowActionTarget(row: TData) {
		return this.openActionMenuRowId === row.id || this.contextMenu?.row.id === row.id;
	}

	openRowActionMenu(row: TData) {
		if (!this.actions) return;

		this.contextMenu = null;
		this.openActionMenuRowId = row.id;
	}

	closeRowActionMenu(row: TData) {
		if (this.openActionMenuRowId === row.id) this.openActionMenuRowId = null;
	}

	closeRowActionMenus() {
		this.openActionMenuRowId = null;
		this.contextMenu = null;
	}

	openRowActionContextMenu(row: TData, event: MouseEvent) {
		if (!this.actions) return;

		event.preventDefault();
		this.openRowActionContextMenuAt(row, event.clientX, event.clientY);
	}

	openRowActionContextMenuAt(row: TData, clientX: number, clientY: number) {
		if (!this.actions) return;

		const menuWidth = 224;
		const menuHeight = 280;
		const viewportPadding = 8;
		const viewportWidth = browser ? window.innerWidth : menuWidth + viewportPadding * 2;
		const viewportHeight = browser ? window.innerHeight : menuHeight + viewportPadding * 2;

		this.openActionMenuRowId = null;
		this.contextMenu = {
			row,
			x: Math.min(Math.max(clientX, viewportPadding), viewportWidth - menuWidth - viewportPadding),
			y: Math.min(Math.max(clientY, viewportPadding), viewportHeight - menuHeight - viewportPadding)
		};
	}

	runRowAction(item: DataTableActionItem) {
		if (item.disabled) return;

		this.closeRowActionMenus();
		void item.onSelect?.();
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
		if (!this.paginationConfig) return;

		this.setSearchParam(PAGE_SEARCH_PARAM, Math.max(1, page));
	}

	setPageIndex(pageIndex: number) {
		this.setPage(pageIndex + 1);
	}

	setPageSize(pageSize: number, options: { resetPage?: boolean } = {}) {
		if (!this.paginationConfig) return;

		this.setSearchParam(PAGE_SIZE_SEARCH_PARAM, this.getValidPageSize(pageSize));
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

export function defineDataTableControls<TData extends DataTableRow>() {
	return <const Config extends DataTableControlsConfig<TData>>(config: Config) => config;
}

export function setupDataTable<
	TData extends DataTableRow,
	ColumnId extends Extract<keyof TData, string> = Extract<keyof TData, string>,
	SortId extends Extract<keyof TData, string> = Extract<keyof TData, string>
>(config: DataTableStateConfig<TData, ColumnId, SortId>) {
	// Svelte contexts are created once, so the tuple uses the base row shape.
	// Cast at the boundary to keep each table setup strongly typed for its own row model.
	return setDataTableContext(new DataTableState(config) as unknown as DataTableState<DataTableRow>);
}

export function getDataTable<TData extends DataTableRow>() {
	// Consumers choose the row type that matches the setup function used above them.
	return getDataTableContext() as unknown as DataTableState<TData>;
}
