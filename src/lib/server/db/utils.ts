import { sql, type SQL, type SQLWrapper } from 'drizzle-orm';

/** Construye un CASE SQL para asignar orden según la posición de cada id. */
export function buildOrderCase(idColumn: SQLWrapper, ids: string[]) {
	const chunks: SQL[] = [sql`case`];

	ids.forEach((id, index) => {
		chunks.push(sql`when ${idColumn} = ${id} then ${index}`);
	});

	chunks.push(sql`end`);

	return sql.join(chunks, sql.raw(' '));
}
