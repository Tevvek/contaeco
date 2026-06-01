import type { RemoteQueryUpdate } from '@sveltejs/kit';
import type { ColumnDef, RowData } from '@tanstack/table-core';

export type DataTableRow = RowData & {
	id: string;
};

export type DataTableQuery<TData extends DataTableRow> = {
	current: TData[] | null | undefined;
	withOverride: (update: (current: TData[]) => TData[]) => () => void;
};

export type DataTableFilterConfig<TData extends DataTableRow> = {
	fields: readonly Extract<keyof TData, string>[];
	placeholder?: string;
	queryParam?: string;
};

export type DataTableSorting<ColumnId extends string = string> = {
	id: ColumnId;
	desc: boolean;
} | null;

export type DataTableSortQuery<ColumnId extends string> = {
	current: DataTableSorting<ColumnId> | null | undefined;
};

export type DataTableSortConfig<
	TData extends DataTableRow,
	SortId extends Extract<keyof TData, string> = Extract<keyof TData, string>
> = {
	fields: readonly SortId[];
	query?: DataTableSortQuery<SortId>;
	command?: (sorting: DataTableSorting<SortId>) => Promise<unknown>;
};

export type DataTableSelectFilterValue = string | number | boolean;

export type DataTableSelectFilterOption<Value extends DataTableSelectFilterValue> = {
	value: Value;
	label: string;
};

export type DataTableSelectFilterConfig<
	TData extends DataTableRow,
	Field extends Extract<keyof TData, string> = Extract<keyof TData, string>
> =
	Field extends Extract<keyof TData, string>
		? {
				field: Field;
				label: string;
				allLabel?: string;
				queryParam?: string;
				options: readonly DataTableSelectFilterOption<
					Extract<NonNullable<TData[Field]>, DataTableSelectFilterValue>
				>[];
			}
		: never;

export type DataTableColumnVisibilityQuery = {
	current: string[] | null | undefined;
};

export type DataTableColumnVisibilityItem<ColumnId extends string> = {
	id: ColumnId;
	label: string;
};

export type DataTableColumnVisibilityConfig<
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

export type DataTableMutationResult = Promise<unknown> & {
	updates: (...updates: RemoteQueryUpdate[]) => Promise<unknown>;
};

export type DataTableFavoriteConfig<TData extends DataTableRow> = {
	command: (params: { id: string; isFavorite: boolean }) => DataTableMutationResult;
	getValue?: (row: TData) => boolean;
	setValue?: (row: TData, isFavorite: boolean) => TData;
	addLabel?: string;
	removeLabel?: string;
};

export type DataTableActionItem = {
	label: string;
	disabled?: boolean;
	variant?: 'default' | 'destructive';
	onSelect?: () => void | Promise<void>;
};

export type DataTableActionGroup = readonly DataTableActionItem[];

export type DataTableActionsConfig<TData extends DataTableRow> = {
	getGroups: (row: TData) => readonly DataTableActionGroup[];
};

export type DataTablePaginationConfig = {
	pageSizeOptions?: number[];
	itemLabel?: string;
	pageSizeLabel?: string;
};

export type GlobalFilterState = string;

export type DataTableSearchParams = Record<string, string | number | boolean>;

export type DataTableInitialSearchParams = Record<string, string | undefined>;

export type DataTableControlsConfig<TData extends DataTableRow> = {
	filter?: DataTableFilterConfig<TData>;
	selectFilters?: readonly DataTableSelectFilterConfig<TData>[];
	pagination?: DataTablePaginationConfig;
};

export type DataTableStateConfig<
	TData extends DataTableRow,
	ColumnId extends Extract<keyof TData, string> = Extract<keyof TData, string>,
	SortId extends Extract<keyof TData, string> = Extract<keyof TData, string>
> = {
	query: DataTableQuery<TData>;
	columns: ColumnDef<TData>[];
	controls?: DataTableControlsConfig<TData>;
	sorting?: DataTableSortConfig<TData, SortId>;
	columnVisibility?: DataTableColumnVisibilityConfig<TData, ColumnId>;
	favorite?: DataTableFavoriteConfig<TData>;
	actions?: DataTableActionsConfig<TData>;
	emptyMessage?: string;
	loadingMessage?: string;
	initialSearchParams?: DataTableInitialSearchParams;
};

export type ColumnWithId<TData extends DataTableRow> = ColumnDef<TData> & {
	id?: string;
	accessorKey?: string;
};
