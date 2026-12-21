CREATE TABLE "diet_entries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "diet_entries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"diet_id" integer NOT NULL,
	"food_id" integer,
	"food_group_id" integer,
	"item_id" integer,
	"activity_id" integer,
	"group_id" integer,
	"level" text NOT NULL,
	"prep" text[] DEFAULT '{}'::text[] NOT NULL,
	"note" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "diet_entries_one_target_chk" CHECK (num_nonnulls("diet_entries"."food_id", "diet_entries"."food_group_id", "diet_entries"."item_id", "diet_entries"."activity_id", "diet_entries"."group_id") = 1),
	CONSTRAINT "diet_entries_level_chk" CHECK ("diet_entries"."level" in ('staple','regular','occasional','limited','excluded')),
	CONSTRAINT "diet_entries_prep_chk" CHECK ("diet_entries"."prep" <@ ARRAY['raw','soaked','sprouted','fermented','cooked','grass-fed','pastured','organic']::text[]),
	CONSTRAINT "diet_entries_status_chk" CHECK ("diet_entries"."status" in ('draft','published'))
);
--> statement-breakpoint
CREATE TABLE "diet_entry_sources" (
	"entry_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"role" text DEFAULT 'defines' NOT NULL,
	"note" text,
	"locator" text,
	CONSTRAINT "diet_entry_sources_entry_id_source_id_pk" PRIMARY KEY("entry_id","source_id"),
	CONSTRAINT "diet_entry_sources_role_chk" CHECK ("diet_entry_sources"."role" in ('defines','context'))
);
--> statement-breakpoint
CREATE TABLE "diet_finding_sources" (
	"finding_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"note" text,
	"locator" text,
	CONSTRAINT "diet_finding_sources_finding_id_source_id_pk" PRIMARY KEY("finding_id","source_id")
);
--> statement-breakpoint
CREATE TABLE "diet_findings" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "diet_findings_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"diet_id" integer NOT NULL,
	"kind" text NOT NULL,
	"basis" text NOT NULL,
	"text" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "diet_findings_kind_chk" CHECK ("diet_findings"."kind" in ('benefit','risk','unknown')),
	CONSTRAINT "diet_findings_basis_chk" CHECK ("diet_findings"."basis" in ('trials','observational','expert-opinion','follower-survey','traditional-record')),
	CONSTRAINT "diet_findings_status_chk" CHECK ("diet_findings"."status" in ('draft','published'))
);
--> statement-breakpoint
CREATE TABLE "diet_relations" (
	"diet_id" integer NOT NULL,
	"related_diet_id" integer NOT NULL,
	"kind" text DEFAULT 'similar' NOT NULL,
	"note" text,
	"rank" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "diet_relations_diet_id_related_diet_id_pk" PRIMARY KEY("diet_id","related_diet_id"),
	CONSTRAINT "diet_relations_kind_chk" CHECK ("diet_relations"."kind" in ('similar','contrast','variant')),
	CONSTRAINT "diet_relations_self_chk" CHECK ("diet_relations"."diet_id" <> "diet_relations"."related_diet_id")
);
--> statement-breakpoint
CREATE TABLE "diet_sources" (
	"diet_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"role" text DEFAULT 'defines' NOT NULL,
	"note" text,
	CONSTRAINT "diet_sources_diet_id_source_id_pk" PRIMARY KEY("diet_id","source_id"),
	CONSTRAINT "diet_sources_role_chk" CHECK ("diet_sources"."role" in ('defines','context'))
);
--> statement-breakpoint
CREATE TABLE "diets" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "diets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"overview" text NOT NULL,
	"overview_more" text,
	"origin" text,
	"fit" text NOT NULL,
	"fit_note" text,
	"caution" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "diets_slug_unique" UNIQUE("slug"),
	CONSTRAINT "diets_fit_chk" CHECK ("diets"."fit" in ('high','partial','low','baseline')),
	CONSTRAINT "diets_status_chk" CHECK ("diets"."status" in ('draft','published','hold','archived')),
	CONSTRAINT "diets_slug_chk" CHECK ("diets"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
ALTER TABLE "diet_entries" ADD CONSTRAINT "diet_entries_diet_id_diets_id_fk" FOREIGN KEY ("diet_id") REFERENCES "public"."diets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_entries" ADD CONSTRAINT "diet_entries_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_entries" ADD CONSTRAINT "diet_entries_food_group_id_food_groups_id_fk" FOREIGN KEY ("food_group_id") REFERENCES "public"."food_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_entries" ADD CONSTRAINT "diet_entries_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_entries" ADD CONSTRAINT "diet_entries_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_entries" ADD CONSTRAINT "diet_entries_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_entry_sources" ADD CONSTRAINT "diet_entry_sources_entry_id_diet_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."diet_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_entry_sources" ADD CONSTRAINT "diet_entry_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_finding_sources" ADD CONSTRAINT "diet_finding_sources_finding_id_diet_findings_id_fk" FOREIGN KEY ("finding_id") REFERENCES "public"."diet_findings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_finding_sources" ADD CONSTRAINT "diet_finding_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_findings" ADD CONSTRAINT "diet_findings_diet_id_diets_id_fk" FOREIGN KEY ("diet_id") REFERENCES "public"."diets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_relations" ADD CONSTRAINT "diet_relations_diet_id_diets_id_fk" FOREIGN KEY ("diet_id") REFERENCES "public"."diets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_relations" ADD CONSTRAINT "diet_relations_related_diet_id_diets_id_fk" FOREIGN KEY ("related_diet_id") REFERENCES "public"."diets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_sources" ADD CONSTRAINT "diet_sources_diet_id_diets_id_fk" FOREIGN KEY ("diet_id") REFERENCES "public"."diets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diet_sources" ADD CONSTRAINT "diet_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "diet_entries_food_uq" ON "diet_entries" USING btree ("diet_id","food_id") WHERE "diet_entries"."food_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "diet_entries_food_group_uq" ON "diet_entries" USING btree ("diet_id","food_group_id") WHERE "diet_entries"."food_group_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "diet_entries_item_uq" ON "diet_entries" USING btree ("diet_id","item_id") WHERE "diet_entries"."item_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "diet_entries_activity_uq" ON "diet_entries" USING btree ("diet_id","activity_id") WHERE "diet_entries"."activity_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "diet_entries_group_uq" ON "diet_entries" USING btree ("diet_id","group_id") WHERE "diet_entries"."group_id" is not null;--> statement-breakpoint
CREATE INDEX "diet_entries_diet_idx" ON "diet_entries" USING btree ("diet_id","status");--> statement-breakpoint
CREATE INDEX "diet_entry_sources_source_idx" ON "diet_entry_sources" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "diet_finding_sources_source_idx" ON "diet_finding_sources" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "diet_findings_diet_idx" ON "diet_findings" USING btree ("diet_id","status");