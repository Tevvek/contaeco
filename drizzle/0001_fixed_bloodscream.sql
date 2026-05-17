ALTER TABLE "clients" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "clients_user_sort_order_idx" ON "clients" USING btree ("user_id","sort_order");