import type { CellContext, ColumnDef } from '@tanstack/table-core';
import {
	getDataTableColumnWidthValue,
	type DataTableColumnConfig
} from '$lib/data-table.constants';
import { renderComponent } from '$lib/components/ui/data-table';
import DataTableFavoriteButton from './data-table-favorite-button.svelte';
import DataTableFavoriteHeader from './data-table-favorite-header.svelte';

type DataTableColumnSpec<TData, ColumnId extends string> =
	| ColumnId
	| ({ id: ColumnId } & Partial<ColumnDef<TData>>);

function getDefaultDataTableCell<TData>({ getValue }: CellContext<TData, unknown>) {
	const value = getValue();
	if (value === null || value === undefined || value === '') return '—';
	return value;
}

export function getDataTableColumns<
	TData,
	const Columns extends readonly DataTableColumnConfig<Extract<keyof TData, string>>[],
	const Specs extends readonly DataTableColumnSpec<TData, Columns[number]['id']>[] =
		readonly DataTableColumnSpec<TData, Columns[number]['id']>[]
>(columns: Columns, specs: Specs): ColumnDef<TData>[] {
	const columnsById = new Map(columns.map((column) => [column.id, column]));

	return specs.map((spec) => {
		const columnId = typeof spec === 'string' ? spec : spec.id;
		const column = columnsById.get(columnId);
		if (!column) throw new Error(`Unknown data table column: ${columnId}`);

		const override = typeof spec === 'string' ? {} : spec;
		return {
			accessorKey: column.id,
			header: column.label,
			cell: getDefaultDataTableCell,
			size: getDataTableColumnWidthValue(column.width),
			...override
		};
	});
}

type DataTableFavoriteColumnOptions = {
	sortable?: boolean;
};

export function getDataTableFavoriteColumn<TData extends { id: string; isFavorite: boolean }>(
	options: DataTableFavoriteColumnOptions = {}
): ColumnDef<TData> {
	return {
		id: 'isFavorite',
		accessorKey: 'isFavorite',
		header: () => renderComponent(DataTableFavoriteHeader),
		cell: ({ row }) =>
			renderComponent(DataTableFavoriteButton, {
				row: row.original
			}),
		size: getDataTableColumnWidthValue('xs'),
		enableSorting: options.sortable ?? true,
		sortDescFirst: true
	};
}
