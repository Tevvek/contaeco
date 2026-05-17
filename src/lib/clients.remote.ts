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
