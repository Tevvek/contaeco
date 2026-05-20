import { CONCEPT_COLUMN_KEYS, REQUIRED_CONCEPT_COLUMN_KEYS } from '$lib/concepts.constants';
import { authedCommand, authedQuery } from '$lib/remote.utils';
import * as v from 'valibot';
import { db } from '$lib/server/db';
import { concepts, userTablePreferences } from '$lib/server/db/schema';
import { and, asc, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';

const TABLE_KEY = 'concepts';
const VISIBLE_CONCEPT_COLUMNS_SCHEMA = v.array(v.picklist(CONCEPT_COLUMN_KEYS));
const OPTIONAL_TEXT_SCHEMA = v.optional(v.pipe(v.string(), v.transform((value) => value.trim() || null)));
const CONCEPT_TYPE_SCHEMA = v.picklist(['product', 'service']);
const DECIMAL_TEXT_SCHEMA = v.pipe(v.string(), v.trim(), v.nonEmpty());
const CONCEPT_FORM_SCHEMA = v.object({
	type: CONCEPT_TYPE_SCHEMA,
	name: v.pipe(v.string(), v.trim(), v.nonEmpty('El nombre es obligatorio')),
	description: OPTIONAL_TEXT_SCHEMA,
	unit: v.pipe(v.string(), v.trim(), v.nonEmpty('La unidad es obligatoria')),
	unitPrice: DECIMAL_TEXT_SCHEMA,
	taxRate: DECIMAL_TEXT_SCHEMA,
	reference: OPTIONAL_TEXT_SCHEMA,
	notes: OPTIONAL_TEXT_SCHEMA,
	isActive: v.optional(v.boolean(), true)
});
const CONCEPT_ID_SCHEMA = v.string();
const UPDATE_CONCEPT_SCHEMA = v.object({ id: CONCEPT_ID_SCHEMA, concept: CONCEPT_FORM_SCHEMA });
const ARCHIVE_CONCEPT_SCHEMA = v.object({ id: CONCEPT_ID_SCHEMA, isActive: v.boolean() });

export const getConcepts = authedQuery(async ({ user }) => {
	return await db.query.concepts.findMany({
		where: eq(concepts.userId, user.id),
		orderBy: [asc(concepts.name)]
	});
});

export const getConcept = authedQuery(CONCEPT_ID_SCHEMA, async ({ user, data: id }) => {
	return await db.query.concepts.findFirst({
		where: and(eq(concepts.id, id), eq(concepts.userId, user.id))
	});
});

export const getConceptColumns = authedQuery(async ({ user }) => {
	const preference = await db.query.userTablePreferences.findFirst({
		where: and(eq(userTablePreferences.userId, user.id), eq(userTablePreferences.tableKey, TABLE_KEY))
	});
	return preference?.visibleColumns ?? null;
});

export const getConceptsListData = authedQuery(async () => {
	const [conceptRows, visibleColumns] = await Promise.all([getConcepts(), getConceptColumns()]);
	return {
		concepts: conceptRows,
		visibleColumns: visibleColumns ? [...new Set([...visibleColumns, ...REQUIRED_CONCEPT_COLUMN_KEYS])] : null
	};
});

export const saveConceptColumns = authedCommand(VISIBLE_CONCEPT_COLUMNS_SCHEMA, async ({ user, data }) => {
	const visibleColumns = [...new Set([...data, ...REQUIRED_CONCEPT_COLUMN_KEYS])];
	await db.insert(userTablePreferences).values({
		id: randomUUID(), userId: user.id, tableKey: TABLE_KEY, visibleColumns
	}).onConflictDoUpdate({
		target: [userTablePreferences.userId, userTablePreferences.tableKey],
		set: { visibleColumns, updatedAt: new Date() }
	});
	return { success: true };
});

export const createConcept = authedCommand(CONCEPT_FORM_SCHEMA, async ({ user, data }) => {
	const id = randomUUID();
	await db.insert(concepts).values({ id, userId: user.id, ...data });
	return { id };
});

export const updateConcept = authedCommand(UPDATE_CONCEPT_SCHEMA, async ({ user, data }) => {
	const [updatedConcept] = await db.update(concepts).set(data.concept)
		.where(and(eq(concepts.id, data.id), eq(concepts.userId, user.id))).returning();
	void getConcept(data.id).set(updatedConcept);
	return { id: data.id };
});

export const setConceptActive = authedCommand(ARCHIVE_CONCEPT_SCHEMA, async ({ user, data }) => {
	const [updatedConcept] = await db.update(concepts).set({ isActive: data.isActive })
		.where(and(eq(concepts.id, data.id), eq(concepts.userId, user.id))).returning();
	void getConcept(data.id).set(updatedConcept);
	return { id: data.id };
});

export const deleteConcept = authedCommand(CONCEPT_ID_SCHEMA, async ({ user, data: id }) => {
	await db.delete(concepts).where(and(eq(concepts.id, id), eq(concepts.userId, user.id)));
	return { id };
});
