CREATE TABLE "user_table_preferences" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"table_key" text NOT NULL,
	"visible_columns" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_table_preferences" ADD CONSTRAINT "user_table_preferences_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_table_preferences_user_id_idx" ON "user_table_preferences" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_table_preferences_user_table_unique" ON "user_table_preferences" USING btree ("user_id","table_key");