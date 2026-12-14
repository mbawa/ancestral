CREATE TABLE "activity_sources" (
	"activity_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"note" text,
	"locator" text,
	CONSTRAINT "activity_sources_activity_id_source_id_pk" PRIMARY KEY("activity_id","source_id")
);
--> statement-breakpoint
CREATE TABLE "item_sources" (
	"item_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"note" text,
	"locator" text,
	CONSTRAINT "item_sources_item_id_source_id_pk" PRIMARY KEY("item_id","source_id")
);
--> statement-breakpoint
ALTER TABLE "activity_sources" ADD CONSTRAINT "activity_sources_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_sources" ADD CONSTRAINT "activity_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sources" ADD CONSTRAINT "item_sources_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_sources" ADD CONSTRAINT "item_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activity_sources_source_idx" ON "activity_sources" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "item_sources_source_idx" ON "item_sources" USING btree ("source_id");