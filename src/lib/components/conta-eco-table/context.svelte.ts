import { createContext } from 'svelte';
import {
	getCoreRowModel,
	getFilteredRowModel,
	getSortedRowModel,
	type ColumnDef,
	type RowData,
	type SortingState,
	type Table
} from '@tanstack/table-core';
import { createSvelteTable } from '$lib/components/ui/data-table';

// -----
// TYPES
// -----

type DataTableRow = RowData & {
	id: string;
};

type DataTableRemote<TData extends DataTableRow> = {
	current: TData[] | null | undefined;
};

type DataTableFilterConfig<TData extends DataTableRow> = {
	fields: Extract<keyof TData, string>[];
	placeholder?: string;
};

type DataTableSortConfig<TData extends DataTableRow> = {
	fields: Extract<keyof TData, string>[];
};

type GlobalFilterState = string;

export type DataTableStateConfig<TData extends DataTableRow> = {
	remote: DataTableRemote<TData>;
	columns: ColumnDef<TData>[];
	filter?: DataTableFilterConfig<TData>;
	sort?: DataTableSortConfig<TData>;
	emptyMessage?: string;
};

type ColumnWithId<TData extends DataTableRow> = ColumnDef<TData> & {
	id?: string;
	accessorKey?: string;
};

// -----
// UTILS
// -----

function getColumnId<TData extends DataTableRow>(column: ColumnDef<TData>) {
	const columnWithId = column as ColumnWithId<TData>;

	return columnWithId.id ?? columnWithId.accessorKey;
}

// -----
// STATE
// -----

class DataTableState<TData extends DataTableRow> {
	readonly remote: DataTableRemote<TData>;
	readonly columns: ColumnDef<TData>[];
	readonly filter: DataTableFilterConfig<TData> | null;
	readonly sort: DataTableSortConfig<TData> | null;
	readonly emptyMessage: string;
	readonly table: Table<TData>;

	globalFilter = $state<GlobalFilterState>('');
	sorting = $state<SortingState>([]);

	// Normalize the remote shape into the plain array TanStack expects.
	// Keeping this named makes the class read in table terms instead of remote-query terms.
	data = $derived.by(() => this.remote.current ?? []);

	constructor(config: DataTableStateConfig<TData>) {
		this.remote = config.remote;
		this.filter = config.filter ?? null;
		this.sort = config.sort ?? null;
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

			// FILTERING
			globalFilterFn: 'includesString',
			getColumnCanGlobalFilter: (column) =>
				this.filter?.fields.includes(column.id as Extract<keyof TData, string>) ?? false,
			onGlobalFilterChange: (updater) => {
				if (updater instanceof Function) this.globalFilter = updater(this.globalFilter);
				else this.globalFilter = updater;
			},

			// SORTING
			enableMultiSort: false,
			onSortingChange: (updater) => {
				if (updater instanceof Function) this.sorting = updater(this.sorting);
				else this.sorting = updater;
			},

			// STATE
			state: {
				get globalFilter() {
					return getGlobalFilter();
				},
				get sorting() {
					return getSorting();
				}
			},

			// INTERNAL
			getRowId: (row) => row.id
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
