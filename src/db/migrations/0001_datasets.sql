CREATE TABLE "food_dataset_values" (
	"dataset_id" integer NOT NULL,
	"nutrient_id" integer NOT NULL,
	"value_status" text NOT NULL,
	"amount" numeric(14, 5),
	"original_amount" numeric(14, 5),
	"original_unit" text,
	"amount_min" numeric(14, 5),
	"amount_max" numeric(14, 5),
	"amount_sd" numeric(14, 5),
	"sample_size" integer,
	"detection_limit" numeric(14, 5),
	"qualitative_level" text,
	"note" text,
	CONSTRAINT "food_dataset_values_dataset_id_nutrient_id_pk" PRIMARY KEY("dataset_id","nutrient_id"),
	CONSTRAINT "dvalues_status_chk" CHECK ("food_dataset_values"."value_status" in ('measured','estimated','below_detection','qualitative_only')),
	CONSTRAINT "dvalues_level_chk" CHECK ("food_dataset_values"."qualitative_level" is null or "food_dataset_values"."qualitative_level" in ('high','moderate','low','trace','none')),
	CONSTRAINT "dvalues_amount_chk" CHECK ("food_dataset_values"."amount" is null or "food_dataset_values"."amount" >= 0),
	CONSTRAINT "dvalues_status_amount_chk" CHECK (("food_dataset_values"."value_status" in ('measured','estimated') and "food_dataset_values"."amount" is not null)
        or ("food_dataset_values"."value_status" = 'below_detection' and "food_dataset_values"."amount" is null)
        or ("food_dataset_values"."value_status" = 'qualitative_only' and "food_dataset_values"."amount" is null and "food_dataset_values"."qualitative_level" is not null)),
	CONSTRAINT "dvalues_range_chk" CHECK (("food_dataset_values"."amount_min" is null or "food_dataset_values"."amount" is null or "food_dataset_values"."amount_min" <= "food_dataset_values"."amount")
        and ("food_dataset_values"."amount_max" is null or "food_dataset_values"."amount" is null or "food_dataset_values"."amount" <= "food_dataset_values"."amount_max")),
	CONSTRAINT "dvalues_sample_chk" CHECK ("food_dataset_values"."sample_size" is null or "food_dataset_values"."sample_size" > 0)
);
--> statement-breakpoint
CREATE TABLE "food_datasets" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "food_datasets_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"food_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"source_food_label" text,
	"match_quality" text DEFAULT 'exact' NOT NULL,
	"basis" text DEFAULT 'per_100g' NOT NULL,
	"sample_note" text,
	"locator" text,
	"is_pinned" boolean DEFAULT false NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "datasets_match_chk" CHECK ("food_datasets"."match_quality" in ('exact','approximate','broader')),
	CONSTRAINT "datasets_basis_chk" CHECK ("food_datasets"."basis" in ('per_100g','per_100ml','per_100g_dry_matter')),
	CONSTRAINT "datasets_review_chk" CHECK ("food_datasets"."review_status" in ('draft','reviewed','published'))
);
--> statement-breakpoint
CREATE TABLE "food_group_members" (
	"food_id" integer NOT NULL,
	"group_id" integer NOT NULL,
	"note" text,
	CONSTRAINT "food_group_members_food_id_group_id_pk" PRIMARY KEY("food_id","group_id")
);
--> statement-breakpoint
CREATE TABLE "food_groups" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "food_groups_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"parent_id" integer,
	"kind" text NOT NULL,
	"is_browse" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "food_groups_slug_unique" UNIQUE("slug"),
	CONSTRAINT "food_groups_kind_chk" CHECK ("food_groups"."kind" in ('family','tag'))
);
--> statement-breakpoint
CREATE TABLE "food_highlights" (
	"food_id" integer NOT NULL,
	"nutrient_id" integer NOT NULL,
	"rank" smallint NOT NULL,
	CONSTRAINT "food_highlights_food_id_rank_pk" PRIMARY KEY("food_id","rank"),
	CONSTRAINT "food_highlights_rank_chk" CHECK ("food_highlights"."rank" between 1 and 3)
);
--> statement-breakpoint
CREATE TABLE "food_images" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "food_images_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"food_id" integer NOT NULL,
	"path" text NOT NULL,
	"alt" text NOT NULL,
	"credit" text,
	"license" text,
	"source_url" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_main" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "food_relations" (
	"food_id" integer NOT NULL,
	"related_food_id" integer NOT NULL,
	"kind" text DEFAULT 'similar' NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "food_relations_food_id_related_food_id_pk" PRIMARY KEY("food_id","related_food_id"),
	CONSTRAINT "food_relations_kind_chk" CHECK ("food_relations"."kind" in ('similar','variant','alternative')),
	CONSTRAINT "food_relations_self_chk" CHECK ("food_relations"."food_id" <> "food_relations"."related_food_id")
);
--> statement-breakpoint
CREATE TABLE "food_slug_history" (
	"old_slug" text PRIMARY KEY NOT NULL,
	"food_id" integer NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "foods" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "foods_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text,
	"overview" text NOT NULL,
	"overview_more" text,
	"safety_note" text,
	"as_eaten_note" text,
	"role" text,
	"is_fortified" boolean DEFAULT false NOT NULL,
	"primary_group_id" integer NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "foods_slug_unique" UNIQUE("slug"),
	CONSTRAINT "foods_status_chk" CHECK ("foods"."status" in ('draft','published','archived')),
	CONSTRAINT "foods_role_chk" CHECK ("foods"."role" is null or "foods"."role" in ('hero','villain','contested','baseline')),
	CONSTRAINT "foods_slug_chk" CHECK ("foods"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and "foods"."slug" not like '%-vs-%')
);
--> statement-breakpoint
CREATE TABLE "nutrient_references" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "nutrient_references_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nutrient_id" integer NOT NULL,
	"authority" text NOT NULL,
	"ref_type" text NOT NULL,
	"amount" numeric(14, 5) NOT NULL,
	"unit" text NOT NULL,
	"population" text NOT NULL,
	"version" text NOT NULL,
	"note" text,
	"source_id" integer,
	"is_default_percent" boolean DEFAULT false NOT NULL,
	CONSTRAINT "nutrient_refs_type_chk" CHECK ("nutrient_references"."ref_type" in ('dv','rda','ai','ul'))
);
--> statement-breakpoint
CREATE TABLE "nutrients" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "nutrients_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"summary" text,
	"section" text NOT NULL,
	"unit" text NOT NULL,
	"classification" text NOT NULL,
	"parent_nutrient_id" integer,
	"form_note" text,
	"is_quantifiable" boolean DEFAULT true NOT NULL,
	"commonly_fortified" boolean DEFAULT false NOT NULL,
	"icon_key" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "nutrients_slug_unique" UNIQUE("slug"),
	CONSTRAINT "nutrients_section_chk" CHECK ("nutrients"."section" in ('macronutrients','vitamins','minerals','fatty-acids','other-compounds','antinutrients')),
	CONSTRAINT "nutrients_class_chk" CHECK ("nutrients"."classification" in ('desirable','undesirable','neutral'))
);
--> statement-breakpoint
CREATE TABLE "popular_rivals" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "popular_rivals_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"food_a_id" integer NOT NULL,
	"food_b_id" integer NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL,
	"note" text,
	CONSTRAINT "popular_rivals_distinct_chk" CHECK ("popular_rivals"."food_a_id" <> "popular_rivals"."food_b_id")
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "sources_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"author_or_org" text,
	"year" integer,
	"url" text,
	"license_note" text,
	"notes" text,
	"source_type" text NOT NULL,
	"evidence_tier" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sources_slug_unique" UNIQUE("slug"),
	CONSTRAINT "sources_type_chk" CHECK ("sources"."source_type" in ('database','peer_reviewed','review','report','book','website','producer_data','internal_placeholder')),
	CONSTRAINT "sources_tier_chk" CHECK ("sources"."evidence_tier" in (1,2,3,4,9))
);
--> statement-breakpoint
ALTER TABLE "food_dataset_values" ADD CONSTRAINT "food_dataset_values_dataset_id_food_datasets_id_fk" FOREIGN KEY ("dataset_id") REFERENCES "public"."food_datasets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_dataset_values" ADD CONSTRAINT "food_dataset_values_nutrient_id_nutrients_id_fk" FOREIGN KEY ("nutrient_id") REFERENCES "public"."nutrients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_datasets" ADD CONSTRAINT "food_datasets_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_datasets" ADD CONSTRAINT "food_datasets_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_group_members" ADD CONSTRAINT "food_group_members_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_group_members" ADD CONSTRAINT "food_group_members_group_id_food_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."food_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_groups" ADD CONSTRAINT "food_groups_parent_id_food_groups_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."food_groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_highlights" ADD CONSTRAINT "food_highlights_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_highlights" ADD CONSTRAINT "food_highlights_nutrient_id_nutrients_id_fk" FOREIGN KEY ("nutrient_id") REFERENCES "public"."nutrients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_images" ADD CONSTRAINT "food_images_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_relations" ADD CONSTRAINT "food_relations_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_relations" ADD CONSTRAINT "food_relations_related_food_id_foods_id_fk" FOREIGN KEY ("related_food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "food_slug_history" ADD CONSTRAINT "food_slug_history_food_id_foods_id_fk" FOREIGN KEY ("food_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "foods" ADD CONSTRAINT "foods_primary_group_id_food_groups_id_fk" FOREIGN KEY ("primary_group_id") REFERENCES "public"."food_groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nutrient_references" ADD CONSTRAINT "nutrient_references_nutrient_id_nutrients_id_fk" FOREIGN KEY ("nutrient_id") REFERENCES "public"."nutrients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nutrient_references" ADD CONSTRAINT "nutrient_references_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nutrients" ADD CONSTRAINT "nutrients_parent_nutrient_id_nutrients_id_fk" FOREIGN KEY ("parent_nutrient_id") REFERENCES "public"."nutrients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "popular_rivals" ADD CONSTRAINT "popular_rivals_food_a_id_foods_id_fk" FOREIGN KEY ("food_a_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "popular_rivals" ADD CONSTRAINT "popular_rivals_food_b_id_foods_id_fk" FOREIGN KEY ("food_b_id") REFERENCES "public"."foods"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dvalues_nutrient_idx" ON "food_dataset_values" USING btree ("nutrient_id");--> statement-breakpoint
CREATE UNIQUE INDEX "datasets_unique_uq" ON "food_datasets" USING btree ("food_id","source_id",coalesce("locator", ''));--> statement-breakpoint
CREATE UNIQUE INDEX "datasets_pinned_uq" ON "food_datasets" USING btree ("food_id") WHERE "food_datasets"."is_pinned" and "food_datasets"."review_status" = 'published';--> statement-breakpoint
CREATE INDEX "datasets_food_idx" ON "food_datasets" USING btree ("food_id");--> statement-breakpoint
CREATE INDEX "datasets_source_idx" ON "food_datasets" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "food_group_members_group_idx" ON "food_group_members" USING btree ("group_id");--> statement-breakpoint
CREATE UNIQUE INDEX "food_highlights_nutrient_uq" ON "food_highlights" USING btree ("food_id","nutrient_id");--> statement-breakpoint
CREATE UNIQUE INDEX "food_images_path_uq" ON "food_images" USING btree ("food_id","path");--> statement-breakpoint
CREATE UNIQUE INDEX "food_images_main_uq" ON "food_images" USING btree ("food_id") WHERE "food_images"."is_main";--> statement-breakpoint
CREATE INDEX "foods_primary_group_idx" ON "foods" USING btree ("primary_group_id");--> statement-breakpoint
CREATE UNIQUE INDEX "nutrient_refs_uq" ON "nutrient_references" USING btree ("nutrient_id","authority","ref_type","population","version");--> statement-breakpoint
CREATE UNIQUE INDEX "nutrient_refs_default_uq" ON "nutrient_references" USING btree ("nutrient_id") WHERE "nutrient_references"."is_default_percent";--> statement-breakpoint
CREATE UNIQUE INDEX "popular_rivals_pair_uq" ON "popular_rivals" USING btree (least("food_a_id", "food_b_id"),greatest("food_a_id", "food_b_id"));