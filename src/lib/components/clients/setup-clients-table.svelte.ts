import { getClients } from '$lib/clients.remote';
import { setupDataTable } from '$lib/components/conta-eco-table/context.svelte';
import type { ColumnDef } from '@tanstack/table-core';

type Client = {
	id: string;
	displayName: string;
	legalName: string;
	taxId: string | null;
	email: string | null;
	phone: string | null;
	isActive: boolean;
};

const columns: ColumnDef<Client>[] = [
	{
		accessorKey: 'displayName',
		header: 'Nombre'
	},
	{
		accessorKey: 'legalName',
		header: 'Nombre fiscal'
	},
	{
		accessorKey: 'taxId',
		header: 'NIF/CIF',
		cell: ({ getValue }) => getValue<string | null>() ?? '—'
	},
	{
		accessorKey: 'email',
		header: 'Email',
		cell: ({ getValue }) => getValue<string | null>() ?? '—'
	},
	{
		accessorKey: 'phone',
		header: 'Teléfono',
		cell: ({ getValue }) => getValue<string | null>() ?? '—'
	},
	{
		accessorKey: 'isActive',
		header: 'Estado',
		cell: ({ getValue }) => (getValue<boolean>() ? 'Activo' : 'Archivado')
	}
];

export function setupClientsTable() {
	setupDataTable<Client>({
		remote: getClients(),
		columns
	});
}
