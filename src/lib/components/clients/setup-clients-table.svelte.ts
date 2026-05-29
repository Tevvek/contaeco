import {
	CLIENT_SORT_FIELDS,
	CLIENT_TABLE_COLUMNS,
	CLIENT_TABLE_CONTROLS,
	CLIENT_VISIBILITY_COLUMNS,
	REQUIRED_CLIENT_COLUMN_KEYS
} from '$lib/clients.constants';
import {
	getClientColumns,
	getClientSorting,
	getClients,
	saveClientColumns,
	saveClientSorting,
	updateClientFavorite
} from '$lib/clients.remote';
import type { ClientTableRow, ClientType } from '$lib/clients.types';
import {
	getDataTableColumns,
	getDataTableFavoriteColumn,
	setupDataTable
} from '$lib/components/conta-eco-table';
import type { ColumnDef } from '@tanstack/table-core';

const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
	company: 'Empresa',
	self_employed: 'Autónomo',
	individual: 'Particular'
};

const CLIENT_ACTIVE_LABELS: Record<string, string> = {
	true: 'Activo',
	false: 'Archivado'
};

const columns: ColumnDef<ClientTableRow>[] = [
	getDataTableFavoriteColumn<ClientTableRow>(),
	...getDataTableColumns<ClientTableRow, typeof CLIENT_TABLE_COLUMNS>(CLIENT_TABLE_COLUMNS, [
		'displayName',
		{
			id: 'type',
			cell: ({ getValue }) => CLIENT_TYPE_LABELS[getValue<ClientType>()]
		},
		'legalName',
		'taxId',
		'email',
		'phone',
		'website',
		'addressLine1',
		'addressLine2',
		'postalCode',
		'city',
		'province',
		'country',
		'billingEmail',
		'paymentTermsDays',
		'invoiceLanguage',
		'currency',
		'notes',
		{
			id: 'isActive',
			cell: ({ getValue }) => CLIENT_ACTIVE_LABELS[String(getValue<boolean>())]
		}
	])
];

type SetupClientsTableConfig = {
	initialSearchParams?: Record<string, string | undefined>;
};

export function setupClientsTable(config: SetupClientsTableConfig = {}) {
	void setupDataTable({
		query: getClients(),
		columns,
		initialSearchParams: config.initialSearchParams,
		controls: CLIENT_TABLE_CONTROLS,
		loadingMessage: 'Cargando clientes...',
		sorting: {
			fields: CLIENT_SORT_FIELDS,
			query: getClientSorting(),
			command: saveClientSorting
		},
		columnVisibility: {
			columns: CLIENT_VISIBILITY_COLUMNS,
			required: REQUIRED_CLIENT_COLUMN_KEYS,
			query: getClientColumns(),
			command: saveClientColumns
		},
		favorite: {
			command: updateClientFavorite,
			addLabel: 'Marcar cliente como favorito',
			removeLabel: 'Quitar cliente de favoritos'
		}
	});
}
