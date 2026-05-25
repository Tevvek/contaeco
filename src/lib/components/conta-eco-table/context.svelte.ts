import { createContext } from 'svelte';
import {
	getCoreRowModel,
	type ColumnDef,
	type RowData,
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

export type DataTableStateConfig<TData extends DataTableRow> = {
	remote: DataTableRemote<TData>;
	columns: ColumnDef<TData>[];
	emptyMessage?: string;
};

// -----
// STATE
// -----

class DataTableState<TData extends DataTableRow> {
	readonly remote: DataTableRemote<TData>;
	readonly columns: ColumnDef<TData>[];
	readonly emptyMessage: string;
	readonly table: Table<TData>;

	// Normalize the remote shape into the plain array TanStack expects.
	// Keeping this named makes the class read in table terms instead of remote-query terms.
	data = $derived.by(() => this.remote.current ?? []);

	constructor(config: DataTableStateConfig<TData>) {
		this.remote = config.remote;
		this.columns = config.columns;
		this.emptyMessage = config.emptyMessage ?? 'No hay resultados.';

		// The getter inside createSvelteTable has its own `this` context.
		// Capture the class instance through an arrow function so the table always reads the latest data.
		const getData = () => this.data;

		this.table = createSvelteTable({
			// DATA
			get data() {
				return getData();
			},
			columns: this.columns,

			// PLUGINS
			getCoreRowModel: getCoreRowModel(),

			// INTERNAL
			getRowId: (row) => row.id
		});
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
	return setDataTableContext(new DataTableState(config) as unknown as DataTableState<DataTableRow>);
}

export function useDataTable<TData extends DataTableRow>() {
	return getDataTableContext() as unknown as DataTableState<TData>;
}
