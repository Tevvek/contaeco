import type { ColumnDef } from '@tanstack/table-core';
import { DATA_TABLE_ACTIONS_COLUMN_ID, DATA_TABLE_FAVORITE_COLUMN_ID } from './columns';
import type { ColumnWithId, DataTableRow, DataTableSelectFilterValue } from './types';

export function getColumnId<TData extends DataTableRow>(column: ColumnDef<TData>) {
	const columnWithId = column as ColumnWithId<TData>;

	return columnWithId.id ?? columnWithId.accessorKey;
}

export function getDefaultFavoriteValue<TData extends DataTableRow>(row: TData) {
	return DATA_TABLE_FAVORITE_COLUMN_ID in row && row[DATA_TABLE_FAVORITE_COLUMN_ID] === true;
}

export function setDefaultFavoriteValue<TData extends DataTableRow>(
	row: TData,
	isFavorite: boolean
) {
	return { ...row, [DATA_TABLE_FAVORITE_COLUMN_ID]: isFavorite } as TData;
}

export function getSelectFilterOptionKey(value: DataTableSelectFilterValue) {
	return String(value);
}

export function isDataTableActionsColumn(columnId: string) {
	return columnId === DATA_TABLE_ACTIONS_COLUMN_ID;
}

export function isDataTableFavoriteColumn(columnId: string) {
	return columnId === DATA_TABLE_FAVORITE_COLUMN_ID;
}
