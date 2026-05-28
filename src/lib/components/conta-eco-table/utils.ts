import type { ColumnDef } from '@tanstack/table-core';
import type { ColumnWithId, DataTableRow, DataTableSelectFilterValue } from './types';

export function getColumnId<TData extends DataTableRow>(column: ColumnDef<TData>) {
	const columnWithId = column as ColumnWithId<TData>;

	return columnWithId.id ?? columnWithId.accessorKey;
}

export function getDefaultFavoriteValue<TData extends DataTableRow>(row: TData) {
	return 'isFavorite' in row && row.isFavorite === true;
}

export function setDefaultFavoriteValue<TData extends DataTableRow>(
	row: TData,
	isFavorite: boolean
) {
	return { ...row, isFavorite } as TData;
}

export function getSelectFilterOptionKey(value: DataTableSelectFilterValue) {
	return String(value);
}
