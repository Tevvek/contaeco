import { CLIENT_COLUMN_KEYS, REQUIRED_CLIENT_COLUMN_KEYS } from '$lib/clients.constants';
import { authedCommand, authedQuery } from '$lib/remote.utils';
import * as v from 'valibot';
import { db } from '$lib/server/db';
import { clients, userTablePreferences } from '$lib/server/db/schema';
import { and, asc, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';

// CONSTANTS
const TABLE_KEY = 'clients';

// SCHEMAS
const VISIBLE_CLIENT_COLUMNS_SCHEMA = v.array(v.picklist(CLIENT_COLUMN_KEYS));
const OPTIONAL_TEXT_SCHEMA = v.optional(v.pipe(v.string(), v.transform((value) => value.trim() || null)));
const CLIENT_TYPE_SCHEMA = v.picklist(['company', 'self_employed', 'individual']);
const CREATE_CLIENT_SCHEMA = v.object({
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

// QUERIES
/** Carga los clientes del usuario autenticado. */
export const getClients = authedQuery(async ({ user }) => {
	return await db.query.clients.findMany({
		where: eq(clients.userId, user.id),
		orderBy: [asc(clients.displayName)]
	});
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
