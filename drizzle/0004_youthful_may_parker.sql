DROP INDEX "clients_user_sort_order_idx";--> statement-breakpoint
ALTER TABLE "clients" DROP COLUMN "sort_order";--> statement-breakpoint
ALTER TABLE "user_table_preferences" DROP COLUMN "column_order";