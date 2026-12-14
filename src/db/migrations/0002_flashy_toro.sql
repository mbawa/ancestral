CREATE TABLE "activities" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "activities_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"overview" text NOT NULL,
	"overview_more" text,
	"safety_note" text,
	"how_to_start" text,
	"role" text,
	"primary_group_id" integer NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "activities_slug_unique" UNIQUE("slug"),
	CONSTRAINT "activities_status_chk" CHECK ("activities"."status" in ('draft','published','hold','archived')),
	CONSTRAINT "activities_role_chk" CHECK ("activities"."role" is null or "activities"."role" in ('hero','villain','contested','baseline')),
	CONSTRAINT "activities_slug_chk" CHECK ("activities"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and "activities"."slug" not like '%-vs-%')
);
--> statement-breakpoint
CREATE TABLE "activity_group_members" (
	"activity_id" integer NOT NULL,
	"group_id" integer NOT NULL,
	"note" text,
	CONSTRAINT "activity_group_members_activity_id_group_id_pk" PRIMARY KEY("activity_id","group_id")
);
--> statement-breakpoint
CREATE TABLE "activity_relations" (
	"activity_id" integer NOT NULL,
	"related_activity_id" integer NOT NULL,
	"kind" text DEFAULT 'similar' NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "activity_relations_activity_id_related_activity_id_pk" PRIMARY KEY("activity_id","related_activity_id"),
	CONSTRAINT "activity_relations_kind_chk" CHECK ("activity_relations"."kind" in ('similar','variant','alternative')),
	CONSTRAINT "activity_relations_self_chk" CHECK ("activity_relations"."activity_id" <> "activity_relations"."related_activity_id")
);
--> statement-breakpoint
CREATE TABLE "goal_entries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "goal_entries_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"goal_id" integer NOT NULL,
	"food_id" integer,
	"item_id" integer,
	"activity_id" integer,
	"food_group_id" integer,
	"group_id" integer,
	"action" text NOT NULL,
	"label_override" text,
	"summary" text NOT NULL,
	"evidence_level" text NOT NULL,
	"impact" text DEFAULT 'medium' NOT NULL,
	"frequency_amount" numeric(8, 2),
	"frequency_unit" text,
	"frequency_period" text,
	"frequency_note" text,
	"caution" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "goal_entries_one_target_chk" CHECK (num_nonnulls("goal_entries"."food_id", "goal_entries"."item_id", "goal_entries"."activity_id", "goal_entries"."food_group_id", "goal_entries"."group_id") = 1),
	CONSTRAINT "goal_entries_action_chk" CHECK ("goal_entries"."action" in ('start','increase','keep','reduce','stop')),
	CONSTRAINT "goal_entries_evidence_chk" CHECK ("goal_entries"."evidence_level" in ('strong','moderate','limited','traditional','debated')),
	CONSTRAINT "goal_entries_impact_chk" CHECK ("goal_entries"."impact" in ('high','medium','low')),
	CONSTRAINT "goal_entries_status_chk" CHECK ("goal_entries"."status" in ('draft','published','hold')),
	CONSTRAINT "goal_entries_freq_chk" CHECK (("goal_entries"."frequency_amount" is null and "goal_entries"."frequency_unit" is null and "goal_entries"."frequency_period" is null)
        or ("goal_entries"."frequency_amount" is not null and "goal_entries"."frequency_unit" is not null and "goal_entries"."frequency_period" is not null)),
	CONSTRAINT "goal_entries_freq_amount_chk" CHECK ("goal_entries"."frequency_amount" is null or "goal_entries"."frequency_amount" > 0),
	CONSTRAINT "goal_entries_freq_unit_chk" CHECK ("goal_entries"."frequency_unit" is null or "goal_entries"."frequency_unit" in ('times','minutes','hours','servings','days')),
	CONSTRAINT "goal_entries_freq_period_chk" CHECK ("goal_entries"."frequency_period" is null or "goal_entries"."frequency_period" in ('day','week','month'))
);
--> statement-breakpoint
CREATE TABLE "goal_entry_sources" (
	"entry_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"stance" text DEFAULT 'supports' NOT NULL,
	"note" text,
	"locator" text,
	CONSTRAINT "goal_entry_sources_entry_id_source_id_pk" PRIMARY KEY("entry_id","source_id"),
	CONSTRAINT "goal_entry_sources_stance_chk" CHECK ("goal_entry_sources"."stance" in ('supports','contradicts','context'))
);
--> statement-breakpoint
CREATE TABLE "goals" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "goals_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"overview" text NOT NULL,
	"overview_more" text,
	"caution" text,
	"hero_image_path" text,
	"hero_image_alt" text,
	"hero_image_credit" text,
	"is_sensitive" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "goals_slug_unique" UNIQUE("slug"),
	CONSTRAINT "goals_status_chk" CHECK ("goals"."status" in ('draft','published','hold','archived')),
	CONSTRAINT "goals_slug_chk" CHECK ("goals"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "groups" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "groups_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"domain" text NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"parent_id" integer,
	"kind" text NOT NULL,
	"is_browse" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "groups_domain_chk" CHECK ("groups"."domain" in ('item','activity')),
	CONSTRAINT "groups_kind_chk" CHECK ("groups"."kind" in ('family','tag')),
	CONSTRAINT "groups_slug_chk" CHECK ("groups"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "item_group_members" (
	"item_id" integer NOT NULL,
	"group_id" integer NOT NULL,
	"note" text,
	CONSTRAINT "item_group_members_item_id_group_id_pk" PRIMARY KEY("item_id","group_id")
);
--> statement-breakpoint
CREATE TABLE "item_relations" (
	"item_id" integer NOT NULL,
	"related_item_id" integer NOT NULL,
	"kind" text DEFAULT 'similar' NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "item_relations_item_id_related_item_id_pk" PRIMARY KEY("item_id","related_item_id"),
	CONSTRAINT "item_relations_kind_chk" CHECK ("item_relations"."kind" in ('similar','variant','alternative')),
	CONSTRAINT "item_relations_self_chk" CHECK ("item_relations"."item_id" <> "item_relations"."related_item_id")
);
--> statement-breakpoint
CREATE TABLE "items" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "items_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"overview" text NOT NULL,
	"overview_more" text,
	"safety_note" text,
	"material_note" text,
	"role" text,
	"primary_group_id" integer NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "items_slug_unique" UNIQUE("slug"),
	CONSTRAINT "items_status_chk" CHECK ("items"."status" in ('draft','published','archived')),
	CONSTRAINT "items_role_chk" CHECK ("items"."role" is null or "items"."role" in ('hero','villain','contested','baseline')),
	CONSTRAINT "items_slug_chk" CHECK ("items"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and "items"."slug" not like '%-vs-%')
);
--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_primary_group_id_groups_id_fk" FOREIGN KEY ("primary_group_id") REFERENCES "public"."groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_group_members" ADD CONSTRAINT "activity_group_members_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_group_members" ADD CONSTRAINT "activity_group_members_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_relations" ADD CONSTRAINT "activity_relations_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_relations" ADD CONSTRAINT "activity_relations_related_activity_id_activities_id_fk" FOREIGN KEY ("related_activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD CONSTRAINT "goal_entries_goal_id_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."goals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD CONSTRAINT "goal_entries_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD CONSTRAINT "goal_entries_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD CONSTRAINT "goal_entries_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD CONSTRAINT "goal_entries_food_group_id_food_groups_id_fk" FOREIGN KEY ("food_group_id") REFERENCES "public"."food_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD CONSTRAINT "goal_entries_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entry_sources" ADD CONSTRAINT "goal_entry_sources_entry_id_goal_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."goal_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "goal_entry_sources" ADD CONSTRAINT "goal_entry_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "groups" ADD CONSTRAINT "groups_parent_id_groups_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_group_members" ADD CONSTRAINT "item_group_members_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_group_members" ADD CONSTRAINT "item_group_members_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_relations" ADD CONSTRAINT "item_relations_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_relations" ADD CONSTRAINT "item_relations_related_item_id_items_id_fk" FOREIGN KEY ("related_item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_primary_group_id_groups_id_fk" FOREIGN KEY ("primary_group_id") REFERENCES "public"."groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activities_primary_group_idx" ON "activities" USING btree ("primary_group_id");--> statement-breakpoint
CREATE INDEX "activity_group_members_group_idx" ON "activity_group_members" USING btree ("group_id");--> statement-breakpoint
CREATE UNIQUE INDEX "goal_entries_food_uq" ON "goal_entries" USING btree ("goal_id","food_id") WHERE "goal_entries"."food_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "goal_entries_item_uq" ON "goal_entries" USING btree ("goal_id","item_id") WHERE "goal_entries"."item_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "goal_entries_activity_uq" ON "goal_entries" USING btree ("goal_id","activity_id") WHERE "goal_entries"."activity_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "goal_entries_food_group_uq" ON "goal_entries" USING btree ("goal_id","food_group_id") WHERE "goal_entries"."food_group_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "goal_entries_group_uq" ON "goal_entries" USING btree ("goal_id","group_id") WHERE "goal_entries"."group_id" is not null;--> statement-breakpoint
CREATE INDEX "goal_entries_goal_idx" ON "goal_entries" USING btree ("goal_id","status");--> statement-breakpoint
CREATE INDEX "goal_entry_sources_source_idx" ON "goal_entry_sources" USING btree ("source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "groups_domain_slug_uq" ON "groups" USING btree ("domain","slug");--> statement-breakpoint
CREATE INDEX "item_group_members_group_idx" ON "item_group_members" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "items_primary_group_idx" ON "items" USING btree ("primary_group_id");