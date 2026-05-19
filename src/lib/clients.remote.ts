import { CLIENT_COLUMN_KEYS, REQUIRED_CLIENT_COLUMN_KEYS } from '$lib/clients.constants';
import { authedCommand, authedQuery } from '$lib/remote.utils';
import * as v from 'valibot';
import { db } from '$lib/server/db';
import { clients, userTablePreferences } from '$lib/server/db/schema';
import { and, asc, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';

// CONSTANTS
const TABLE_KEY = 'clients';

// HELPERS
function canDeleteClientPlaceholder(client: { id: string }) {
	// TODO: sustituir por una comprobación real con facturas/presupuestos asociados.
	return client.id.charCodeAt(0) % 2 === 0;
}

function decorateClient<Client extends { id: string }>(client: Client) {
	const canBeDeleted = canDeleteClientPlaceholder(client);
	return {
		...client,
		canBeDeleted,
		canBeArchived: !canBeDeleted
	};
}

// SCHEMAS
const VISIBLE_CLIENT_COLUMNS_SCHEMA = v.array(v.picklist(CLIENT_COLUMN_KEYS));
const OPTIONAL_TEXT_SCHEMA = v.optional(v.pipe(v.string(), v.transform((value) => value.trim() || null)));
const CLIENT_TYPE_SCHEMA = v.picklist(['company', 'self_employed', 'individual']);
const CLIENT_FORM_SCHEMA = v.object({
	type: CLIENT_TYPE_SCHEMA,
	displayName: v.pipe(v.string(), v.trim(), v.nonEmpty('El nombre visible es obligatorio')),
	legalName: v.pipe(v.string(), v.trim(), v.nonEmpty('El nombre fiscal es obligatorio')),
	taxId: OPTIONAL_TEXT_SCHEMA,
	email: OPTIONAL_TEXT_SCHEMA,
	phone: OPTIONAL_TEXT_SCHEMA,
	website: OPTIONAL_TEXT_SCHEMA,
	addressLine1: OPTIONAL_TEXT_SCHEMA,
	addressLine2: OPTIONAL_TEXT_SCHEMA,
	postalCode: OPTIONAL_TEXT_SCHEMA,
	city: OPTIONAL_TEXT_SCHEMA,
	province: OPTIONAL_TEXT_SCHEMA,
	country: v.pipe(v.string(), v.trim(), v.nonEmpty('El país es obligatorio')),
	billingEmail: OPTIONAL_TEXT_SCHEMA,
	paymentTermsDays: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0)), 0),
	invoiceLanguage: v.optional(v.pipe(v.string(), v.trim(), v.nonEmpty()), 'es'),
	currency: v.optional(v.pipe(v.string(), v.trim(), v.nonEmpty()), 'EUR'),
	notes: OPTIONAL_TEXT_SCHEMA
});
const CREATE_CLIENT_SCHEMA = CLIENT_FORM_SCHEMA;
const CLIENT_ID_SCHEMA = v.string();
const UPDATE_CLIENT_SCHEMA = v.object({
	id: CLIENT_ID_SCHEMA,
	client: CLIENT_FORM_SCHEMA
});


// QUERIES
/** Carga los clientes del usuario autenticado. */
export const getClients = authedQuery(async ({ user }) => {
	const clientRows = await db.query.clients.findMany({
		where: eq(clients.userId, user.id),
		orderBy: [asc(clients.displayName)]
	});

	return clientRows.map(decorateClient);
});

/** Carga un cliente del usuario autenticado por id. */
export const getClient = authedQuery(CLIENT_ID_SCHEMA, async ({ user, data: id }) => {
	const client = await db.query.clients.findFirst({
		where: and(eq(clients.id, id), eq(clients.userId, user.id))
	});

	return client ? decorateClient(client) : client;
});

/** Carga las columnas visibles preferidas del usuario. */
export const getClientColumns = authedQuery(async ({ user }) => {
	const preference = await db.query.userTablePreferences.findFirst({
		where: and(eq(userTablePreferences.userId, user.id), eq(userTablePreferences.tableKey, TABLE_KEY))
	});

	return preference?.visibleColumns ?? null;
});

/** Carga los datos necesarios para pintar el listado. */
export const getClientsListData = authedQuery(async () => {
	const [clientRows, visibleColumns] = await Promise.all([getClients(), getClientColumns()]);

	return {
		clients: clientRows,
		visibleColumns: visibleColumns ? [...new Set([...visibleColumns, ...REQUIRED_CLIENT_COLUMN_KEYS])] : null
	};
});

// COMMANDS
/** Guarda las columnas visibles seleccionadas. */
export const saveClientColumns = authedCommand(VISIBLE_CLIENT_COLUMNS_SCHEMA, async ({ user, data }) => {
	const visibleColumns = [...new Set([...data, ...REQUIRED_CLIENT_COLUMN_KEYS])];

	await db
		.insert(userTablePreferences)
		.values({
			id: randomUUID(),
			userId: user.id,
			tableKey: TABLE_KEY,
			visibleColumns
		})
		.onConflictDoUpdate({
			target: [userTablePreferences.userId, userTablePreferences.tableKey],
			set: {
				visibleColumns,
				updatedAt: new Date()
			}
		});

	return { success: true };
});

/** Crea un cliente para el usuario autenticado. */
export const createClient = authedCommand(CREATE_CLIENT_SCHEMA, async ({ user, data }) => {
	const id = randomUUID();

	await db.insert(clients).values({
		id,
		userId: user.id,
		type: data.type,
		displayName: data.displayName,
		legalName: data.legalName,
		taxId: data.taxId,
		email: data.email,
		phone: data.phone,
		website: data.website,
		addressLine1: data.addressLine1,
		addressLine2: data.addressLine2,
		postalCode: data.postalCode,
		city: data.city,
		province: data.province,
		country: data.country,
		billingEmail: data.billingEmail,
		paymentTermsDays: data.paymentTermsDays,
		invoiceLanguage: data.invoiceLanguage,
		currency: data.currency,
		notes: data.notes
	});

	return { id };
});

/** Actualiza un cliente del usuario autenticado. */
export const updateClient = authedCommand(UPDATE_CLIENT_SCHEMA, async ({ user, data }) => {
	const [updatedClient] = await db
		.update(clients)
		.set({
			type: data.client.type,
			displayName: data.client.displayName,
			legalName: data.client.legalName,
			taxId: data.client.taxId,
			email: data.client.email,
			phone: data.client.phone,
			website: data.client.website,
			addressLine1: data.client.addressLine1,
			addressLine2: data.client.addressLine2,
			postalCode: data.client.postalCode,
			city: data.client.city,
			province: data.client.province,
			country: data.client.country,
			billingEmail: data.client.billingEmail,
			paymentTermsDays: data.client.paymentTermsDays,
			invoiceLanguage: data.client.invoiceLanguage,
			currency: data.client.currency,
			notes: data.client.notes
		})
		.where(and(eq(clients.id, data.id), eq(clients.userId, user.id)))
		.returning();

	if (!updatedClient) throw new Error('No se ha encontrado el cliente.');
	void getClient(data.id).set(decorateClient(updatedClient));
	await getClientsListData().refresh();

	return { id: data.id };
});

async function updateClientActiveStatus(id: string, userId: string, isActive: boolean) {
	const [updatedClient] = await db
		.update(clients)
		.set({ isActive })
		.where(and(eq(clients.id, id), eq(clients.userId, userId)))
		.returning();

	if (!updatedClient) throw new Error('No se ha encontrado el cliente.');
	const decoratedClient = decorateClient(updatedClient);
	void getClient(id).set(decoratedClient);
	await getClientsListData().refresh();
	return { id };
}

/** Archiva un cliente del usuario autenticado. */
export const archiveClient = authedCommand(CLIENT_ID_SCHEMA, async ({ user, data: id }) => {
	const client = await db.query.clients.findFirst({
		where: and(eq(clients.id, id), eq(clients.userId, user.id))
	});

	if (!client) throw new Error('No se ha encontrado el cliente.');
	if (!decorateClient(client).canBeArchived) {
		throw new Error('No se puede archivar este cliente.');
	}

	return await updateClientActiveStatus(id, user.id, false);
});

/** Reactiva un cliente del usuario autenticado. */
export const reactivateClient = authedCommand(CLIENT_ID_SCHEMA, async ({ user, data: id }) => {
	const client = await db.query.clients.findFirst({
		where: and(eq(clients.id, id), eq(clients.userId, user.id))
	});

	if (!client) throw new Error('No se ha encontrado el cliente.');
	return await updateClientActiveStatus(id, user.id, true);
});

/** Elimina un cliente del usuario autenticado. */
export const deleteClient = authedCommand(CLIENT_ID_SCHEMA, async ({ user, data: id }) => {
	const client = await db.query.clients.findFirst({
		where: and(eq(clients.id, id), eq(clients.userId, user.id))
	});

	if (!client) throw new Error('No se ha encontrado el cliente.');
	if (!canDeleteClientPlaceholder(client)) {
		throw new Error('No se puede eliminar este cliente porque tiene documentos asociados.');
	}

	await db.delete(clients).where(and(eq(clients.id, id), eq(clients.userId, user.id)));
	await getClientsListData().refresh();
	return { id };
});
