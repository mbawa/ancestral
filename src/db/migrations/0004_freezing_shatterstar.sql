ALTER TABLE "goal_entries" ADD COLUMN "tag" text;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD COLUMN "question" text;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD COLUMN "ask_in_game" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "goal_entries" ADD CONSTRAINT "goal_entries_tag_chk" CHECK ("goal_entries"."tag" is null or char_length("goal_entries"."tag") <= 60);