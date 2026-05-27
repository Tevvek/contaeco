import { getClients, updateClientFavorite } from '$lib/clients.remote';
import { DataTableFavoriteButton, setupDataTable } from '$lib/components/conta-eco-table';
import { renderComponent } from '$lib/components/ui/data-table';
import type { ColumnDef } from '@tanstack/table-core';

type ClientType = 'company' | 'self_employed' | 'individual';

type Client = {
	id: string;
	userId: string;
	type: ClientType;
	displayName: string;
	legalName: string;
	taxId: string | null;
	email: string | null;
	phone: string | null;
	website: string | null;
	addressLine1: string | null;
	addressLine2: string | null;
	postalCode: string | null;
	city: string | null;
	province: string | null;
	country: string;
	billingEmail: string | null;
	paymentTermsDays: number | null;
	invoiceLanguage: string | null;
	currency: string;
	notes: string | null;
	isFavorite: boolean;
	isActive: boolean;
	createdAt: Date;
	updatedAt: Date;
	canBeDeleted: boolean;
	canBeArchived: boolean;
};

const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
	company: 'Empresa',
	self_employed: 'Autónomo',
	individual: 'Particular'
};

function emptyText(value: string | null | undefined) {
	return value || '—';
}

const columns: ColumnDef<Client>[] = [
	{
		id: 'favorite',
		header: '',
		cell: ({ row }) =>
			renderComponent(DataTableFavoriteButton, {
				row: row.original
			})
	},
	{
		accessorKey: 'displayName',
		header: 'Nombre'
	},
	{
		accessorKey: 'type',
		header: 'Tipo',
		cell: ({ getValue }) => CLIENT_TYPE_LABELS[getValue<ClientType>()]
	},
	{
		accessorKey: 'legalName',
		header: 'Nombre fiscal'
	},
	{
		accessorKey: 'taxId',
		header: 'NIF/CIF',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'email',
		header: 'Email',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'phone',
		header: 'Teléfono',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'website',
		header: 'Web',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'addressLine1',
		header: 'Dirección 1',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'addressLine2',
		header: 'Dirección 2',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'postalCode',
		header: 'Código postal',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'city',
		header: 'Ciudad',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'province',
		header: 'Provincia',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'country',
		header: 'País'
	},
	{
		accessorKey: 'billingEmail',
		header: 'Email facturación',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'paymentTermsDays',
		header: 'Pago días',
		cell: ({ getValue }) => getValue<number | null>() ?? '—'
	},
	{
		accessorKey: 'invoiceLanguage',
		header: 'Idioma factura',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
	},
	{
		accessorKey: 'currency',
		header: 'Moneda'
	},
	{
		accessorKey: 'notes',
		header: 'Notas',
		cell: ({ getValue }) => emptyText(getValue<string | null>())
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
		columns,
		sort: {
			fields: [
				'displayName',
				'type',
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
				'isActive'
			]
		},
		filter: {
			fields: [
				'displayName',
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
				'notes'
			]
		},
		favorite: {
			update: ({ id, isFavorite }) => updateClientFavorite({ id, isFavorite }),
			addLabel: 'Marcar cliente como favorito',
			removeLabel: 'Quitar cliente de favoritos'
		},
		pagination: {
			itemLabel: 'cliente(s)',
			pageSizeLabel: 'Clientes por página'
		}
	});
}
