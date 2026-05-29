import { relations, sql } from 'drizzle-orm';
import {
	boolean,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uniqueIndex
} from 'drizzle-orm/pg-core';

import { user } from './auth.schema';

export const clientType = pgEnum('client_type', ['company', 'self_employed', 'individual']);

export const clients = pgTable(
	'clients',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),

		type: clientType('type').notNull().default('company'),
		displayName: text('display_name').notNull(),
		legalName: text('legal_name').notNull(),
		taxId: text('tax_id'),

		email: text('email'),
		phone: text('phone'),
		website: text('website'),

		addressLine1: text('address_line1'),
		addressLine2: text('address_line2'),
		postalCode: text('postal_code'),
		city: text('city'),
		province: text('province'),
		country: text('country').notNull().default('ES'),

		billingEmail: text('billing_email'),
		paymentTermsDays: integer('payment_terms_days'),
		invoiceLanguage: text('invoice_language').default('es'),
		currency: text('currency').notNull().default('EUR'),

		notes: text('notes'),
		isFavorite: boolean('is_favorite').notNull().default(false),
		isActive: boolean('is_active').notNull().default(true),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('clients_user_id_idx').on(table.userId),
		index('clients_user_display_name_idx').on(table.userId, table.displayName),
		index('clients_user_tax_id_idx').on(table.userId, table.taxId),
		uniqueIndex('clients_user_tax_id_unique')
			.on(table.userId, table.taxId)
			.where(sql`${table.taxId} is not null`)
	]
);

export const userTablePreferences = pgTable(
	'user_table_preferences',
	{
		id: text('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		tableKey: text('table_key').notNull(),
		visibleColumns: jsonb('visible_columns').$type<string[] | null>(),
		sorting: jsonb('sorting').$type<{ id: string; desc: boolean } | null>(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('user_table_preferences_user_id_idx').on(table.userId),
		uniqueIndex('user_table_preferences_user_table_unique').on(table.userId, table.tableKey)
	]
);

export const clientsRelations = relations(clients, ({ one }) => ({
	user: one(user, {
		fields: [clients.userId],
		references: [user.id]
	})
}));

export const userTablePreferencesRelations = relations(userTablePreferences, ({ one }) => ({
	user: one(user, {
		fields: [userTablePreferences.userId],
		references: [user.id]
	})
}));
