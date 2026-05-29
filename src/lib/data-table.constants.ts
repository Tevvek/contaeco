export const DATA_TABLE_COLUMN_WIDTHS = {
	xs: 72,
	sm: 120,
	md: 180,
	lg: 240,
	xl: 320
} as const;

export type DataTableColumnWidth = keyof typeof DATA_TABLE_COLUMN_WIDTHS;

export type DataTableColumnConfig<ColumnId extends string = string> = {
	id: ColumnId;
	label: string;
	sortable: boolean;
	filterable: boolean;
	hideable: boolean;
	width?: DataTableColumnWidth;
};

export function getDataTableColumnWidthValue(width: DataTableColumnWidth = 'md') {
	return DATA_TABLE_COLUMN_WIDTHS[width];
}

export function defineDataTableColumns<Row>() {
	return <const Columns extends readonly DataTableColumnConfig<Extract<keyof Row, string>>[]>(
		columns: Columns
	) => columns;
}

type ColumnKeys<Columns extends readonly DataTableColumnConfig[]> = Columns extends readonly [
	infer Head,
	...infer Tail
]
	? Head extends DataTableColumnConfig
		? Tail extends readonly DataTableColumnConfig[]
			? readonly [Head['id'], ...ColumnKeys<Tail>]
			: readonly []
		: readonly []
	: readonly [];

type ColumnKeysWhere<
	Columns extends readonly DataTableColumnConfig[],
	Key extends 'sortable' | 'filterable' | 'hideable',
	Value extends boolean
> = Columns extends readonly [infer Head, ...infer Tail]
	? Head extends DataTableColumnConfig
		? Tail extends readonly DataTableColumnConfig[]
			? Head extends Record<Key, Value>
				? readonly [Head['id'], ...ColumnKeysWhere<Tail, Key, Value>]
				: ColumnKeysWhere<Tail, Key, Value>
			: readonly []
		: readonly []
	: readonly [];

type VisibilityColumns<Columns extends readonly DataTableColumnConfig[]> =
	Columns extends readonly [infer Head, ...infer Tail]
		? Head extends DataTableColumnConfig
			? Tail extends readonly DataTableColumnConfig[]
				? readonly [{ id: Head['id']; label: Head['label'] }, ...VisibilityColumns<Tail>]
				: readonly []
			: readonly []
		: readonly [];

export function getColumnKeys<const Columns extends readonly DataTableColumnConfig[]>(
	columns: Columns
) {
	return columns.map(({ id }) => id) as unknown as ColumnKeys<Columns>;
}

export function getRequiredColumnKeys<const Columns extends readonly DataTableColumnConfig[]>(
	columns: Columns
) {
	return columns
		.filter(({ hideable }) => !hideable)
		.map(({ id }) => id) as unknown as ColumnKeysWhere<Columns, 'hideable', false>;
}

export function getSortableColumnKeys<const Columns extends readonly DataTableColumnConfig[]>(
	columns: Columns
) {
	return columns
		.filter(({ sortable }) => sortable)
		.map(({ id }) => id) as unknown as ColumnKeysWhere<Columns, 'sortable', true>;
}

export function getFilterableColumnKeys<const Columns extends readonly DataTableColumnConfig[]>(
	columns: Columns
) {
	return columns
		.filter(({ filterable }) => filterable)
		.map(({ id }) => id) as unknown as ColumnKeysWhere<Columns, 'filterable', true>;
}

export function getVisibilityColumns<const Columns extends readonly DataTableColumnConfig[]>(
	columns: Columns
) {
	return columns.map(({ id, label }) => ({ id, label })) as unknown as VisibilityColumns<Columns>;
}
