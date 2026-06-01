import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { toast } from 'svelte-sonner';
import {
	CLIENT_SORT_FIELDS,
	CLIENT_TABLE_COLUMNS,
	CLIENT_TABLE_CONTROLS,
	CLIENT_VISIBILITY_COLUMNS,
	REQUIRED_CLIENT_COLUMN_KEYS
} from '$lib/clients.constants';
import {
	archiveClient,
	deleteClient,
	getClientColumns,
	getClientSorting,
	getClients,
	reactivateClient,
	saveClientColumns,
	saveClientSorting,
	updateClientFavorite
} from '$lib/clients.remote';
import type { ClientTableRow, ClientType } from '$lib/clients.types';
import {
	getDataTableActionsColumn,
	getDataTableColumns,
	getDataTableFavoriteColumn,
	setupDataTable,
	type DataTableActionGroup,
	type DataTableActionItem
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
	]),
	getDataTableActionsColumn<ClientTableRow>()
];

type SetupClientsTableConfig = {
	initialSearchParams?: Record<string, string | undefined>;
};

// ACTIONS

function getClientLabel(client: ClientTableRow) {
	return client.displayName || client.legalName || client.taxId || client.id;
}

// Navigation actions
function getViewClientAction(client: ClientTableRow): DataTableActionItem {
	return {
		label: 'Ver cliente',
		onSelect: () => void goto(resolve(`/panel/clientes/${client.id}`))
	};
}

function getEditClientAction(client: ClientTableRow): DataTableActionItem {
	return {
		label: 'Editar cliente',
		onSelect: () => void goto(resolve(`/panel/clientes/${client.id}?editar=true`))
	};
}

// Document creation actions
function getCreateInvoiceAction(client: ClientTableRow): DataTableActionItem {
	void client;
	return {
		label: 'Crear factura',
		disabled: true
	};
}

function getCreateQuoteAction(client: ClientTableRow): DataTableActionItem {
	void client;
	return {
		label: 'Crear presupuesto',
		disabled: true
	};
}

// Contact action
function getEmailClientAction(client: ClientTableRow): DataTableActionItem {
	return {
		label: 'Enviar email',
		disabled: !client.email,
		onSelect: () => {
			if (!client.email) return;

			window.location.href = `mailto:${client.email}`;
		}
	};
}

// Status and delete actions
async function archiveClientFromTable(client: ClientTableRow) {
	if (!window.confirm(`¿Archivar ${getClientLabel(client)}?`)) return;

	try {
		await archiveClient(client.id);
		toast.success(`Cliente archivado: ${getClientLabel(client)}`);
	} catch (error) {
		toast.error(error instanceof Error ? error.message : 'No se ha podido archivar el cliente.');
	}
}

async function reactivateClientFromTable(client: ClientTableRow) {
	try {
		await reactivateClient(client.id);
		toast.success(`Cliente reactivado: ${getClientLabel(client)}`);
	} catch (error) {
		toast.error(error instanceof Error ? error.message : 'No se ha podido reactivar el cliente.');
	}
}

async function deleteClientFromTable(client: ClientTableRow) {
	if (!window.confirm(`¿Eliminar ${getClientLabel(client)}? Esta acción no se puede deshacer.`))
		return;

	try {
		await deleteClient(client.id);
		toast.success(`Cliente eliminado: ${getClientLabel(client)}`);
	} catch (error) {
		toast.error(error instanceof Error ? error.message : 'No se ha podido eliminar el cliente.');
	}
}

function getDeleteClientAction(client: ClientTableRow): DataTableActionItem {
	return {
		label: 'Eliminar cliente',
		variant: 'destructive',
		onSelect: () => deleteClientFromTable(client)
	};
}

function getArchiveOrReactivateClientAction(client: ClientTableRow): DataTableActionItem {
	return {
		label: client.isActive ? 'Archivar cliente' : 'Reactivar cliente',
		variant: 'destructive',
		onSelect: () =>
			client.isActive ? archiveClientFromTable(client) : reactivateClientFromTable(client)
	};
}

function getClientDangerAction(client: ClientTableRow): DataTableActionItem {
	return client.canBeDeleted
		? getDeleteClientAction(client)
		: getArchiveOrReactivateClientAction(client);
}

function getClientActionGroups(client: ClientTableRow): DataTableActionGroup[] {
	return [
		[
			getViewClientAction(client),
			getEditClientAction(client),
			getCreateInvoiceAction(client),
			getCreateQuoteAction(client),
			getEmailClientAction(client)
		],
		[getClientDangerAction(client)]
	];
}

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
		},
		actions: {
			getGroups: getClientActionGroups
		}
	});
}
