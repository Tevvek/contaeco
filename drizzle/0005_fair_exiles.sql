CREATE TYPE "public"."concept_type" AS ENUM('product', 'service');--> statement-breakpoint
CREATE TABLE "concepts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" "concept_type" DEFAULT 'service' NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"unit" text DEFAULT 'unidad' NOT NULL,
	"unit_price" numeric(12, 2) DEFAULT '0' NOT NULL,
	"tax_rate" numeric(5, 2) DEFAULT '21' NOT NULL,
	"reference" text,
	"notes" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "concepts" ADD CONSTRAINT "concepts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "concepts_user_id_idx" ON "concepts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "concepts_user_name_idx" ON "concepts" USING btree ("user_id","name");--> statement-breakpoint
CREATE INDEX "concepts_user_type_idx" ON "concepts" USING btree ("user_id","type");