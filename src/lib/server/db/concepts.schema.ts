import { relations } from 'drizzle-orm';
import { boolean, index, numeric, pgEnum, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

import { user } from './auth.schema';

export const conceptType = pgEnum('concept_type', ['product', 'service']);

export const concepts = pgTable(
	'concepts',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),

		type: conceptType('type').notNull().default('service'),
		name: text('name').notNull(),
		description: text('description'),
		unit: text('unit').notNull().default('unidad'),
		unitPrice: numeric('unit_price', { precision: 12, scale: 2 }).notNull().default('0'),
		taxRate: numeric('tax_rate', { precision: 5, scale: 2 }).notNull().default('21'),
		reference: text('reference'),
		notes: text('notes'),
		isActive: boolean('is_active').notNull().default(true),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('concepts_user_id_idx').on(table.userId),
		index('concepts_user_name_idx').on(table.userId, table.name),
		index('concepts_user_type_idx').on(table.userId, table.type)
	]
);

export const conceptsRelations = relations(concepts, ({ one }) => ({
	user: one(user, {
		fields: [concepts.userId],
		references: [user.id]
	})
}));
