import { and, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { clients } from '$lib/server/db/clients.schema';

export const load = async ({ locals, params }) => {
	const [client] = await db
		.select({
			displayName: clients.displayName,
			legalName: clients.legalName,
			taxId: clients.taxId
		})
		.from(clients)
		.where(and(eq(clients.id, params.id), eq(clients.userId, locals.user!.id)))
		.limit(1);

	return {
		clientBreadcrumbLabel: client?.displayName || client?.legalName || client?.taxId || params.id
	};
};
