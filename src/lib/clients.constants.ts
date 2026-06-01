import type { ClientTableRow } from '$lib/clients.types';
import { defineDataTableControls } from '$lib/components/conta-eco-table';
import {
	defineDataTableColumns,
	getColumnKeys,
	getFilterableColumnKeys,
	getRequiredColumnKeys,
	getSortableColumnKeys,
	getVisibilityColumns
} from '$lib/data-table.constants';

export const CLIENT_TABLE_COLUMNS = defineDataTableColumns<ClientTableRow>()([
	{
		id: 'displayName',
		label: 'Nombre',
		sortable: true,
		filterable: true,
		hideable: false,
		width: 'lg'
	},
	{ id: 'type', label: 'Tipo', sortable: true, filterable: false, hideable: true, width: 'sm' },
	{
		id: 'legalName',
		label: 'Nombre fiscal',
		sortable: true,
		filterable: true,
		hideable: true,
		width: 'lg'
	},
	{ id: 'taxId', label: 'NIF/CIF', sortable: true, filterable: true, hideable: true, width: 'md' },
	{ id: 'email', label: 'Email', sortable: true, filterable: true, hideable: true, width: 'lg' },
	{ id: 'phone', label: 'Teléfono', sortable: true, filterable: true, hideable: true, width: 'md' },
	{ id: 'website', label: 'Web', sortable: true, filterable: true, hideable: true, width: 'lg' },
	{
		id: 'addressLine1',
		label: 'Dirección',
		sortable: true,
		filterable: true,
		hideable: true,
		width: 'xl'
	},
	{
		id: 'addressLine2',
		label: 'Dirección 2',
		sortable: true,
		filterable: true,
		hideable: true,
		width: 'lg'
	},
	{ id: 'postalCode', label: 'CP', sortable: true, filterable: true, hideable: true, width: 'sm' },
	{ id: 'city', label: 'Ciudad', sortable: true, filterable: true, hideable: true, width: 'md' },
	{
		id: 'province',
		label: 'Provincia',
		sortable: true,
		filterable: true,
		hideable: true,
		width: 'md'
	},
	{ id: 'country', label: 'País', sortable: true, filterable: true, hideable: true, width: 'sm' },
	{
		id: 'billingEmail',
		label: 'Email facturación',
		sortable: true,
		filterable: true,
		hideable: true,
		width: 'lg'
	},
	{
		id: 'paymentTermsDays',
		label: 'Días de pago',
		sortable: true,
		filterable: false,
		hideable: true,
		width: 'sm'
	},
	{
		id: 'invoiceLanguage',
		label: 'Idioma',
		sortable: true,
		filterable: false,
		hideable: true,
		width: 'sm'
	},
	{
		id: 'currency',
		label: 'Moneda',
		sortable: true,
		filterable: false,
		hideable: true,
		width: 'sm'
	},
	{ id: 'notes', label: 'Notas', sortable: true, filterable: true, hideable: true, width: 'xl' },
	{
		id: 'isActive',
		label: 'Activo',
		sortable: true,
		filterable: false,
		hideable: true,
		width: 'sm'
	}
]);

export type ClientColumnKey = (typeof CLIENT_TABLE_COLUMNS)[number]['id'];

export const CLIENT_COLUMN_KEYS = getColumnKeys(CLIENT_TABLE_COLUMNS);
export const REQUIRED_CLIENT_COLUMN_KEYS = getRequiredColumnKeys(CLIENT_TABLE_COLUMNS);
export const CLIENT_SORT_FIELDS = getSortableColumnKeys(CLIENT_TABLE_COLUMNS);
export const CLIENT_SORTING_FIELDS = ['isFavorite', ...CLIENT_SORT_FIELDS] as const;
export type ClientSortingKey = (typeof CLIENT_SORTING_FIELDS)[number];
export const CLIENT_FILTER_FIELDS = getFilterableColumnKeys(CLIENT_TABLE_COLUMNS);
export const CLIENT_VISIBILITY_COLUMNS = getVisibilityColumns(CLIENT_TABLE_COLUMNS);

export const CLIENT_ACTIVE_FILTER_OPTIONS = [
	{ value: true, label: 'Activos' },
	{ value: false, label: 'Archivados' }
] as const;

export const CLIENT_FAVORITE_FILTER_OPTIONS = [
	{ value: true, label: 'Favoritos' },
	{ value: false, label: 'No favoritos' }
] as const;

export const CLIENT_TABLE_CONTROLS = defineDataTableControls<ClientTableRow>()({
	filter: {
		fields: CLIENT_FILTER_FIELDS,
		queryParam: 'buscar'
	},
	selectFilters: [
		{
			field: 'isFavorite',
			label: 'Favorito',
			allLabel: 'Todos',
			queryParam: 'favorito',
			options: CLIENT_FAVORITE_FILTER_OPTIONS
		},
		{
			field: 'isActive',
			label: 'Estado',
			allLabel: 'Todos',
			queryParam: 'estado',
			options: CLIENT_ACTIVE_FILTER_OPTIONS
		}
	],
	pagination: {
		itemLabel: 'cliente(s)',
		pageSizeLabel: 'Clientes por página'
	}
});
