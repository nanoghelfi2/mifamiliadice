CREATE TYPE "public"."reaction_target_type" AS ENUM('comment', 'phrase');--> statement-breakpoint
CREATE TYPE "public"."reaction_type" AS ENUM('love', 'funny', 'nostalgia');--> statement-breakpoint
CREATE TABLE "reactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"target_type" "reaction_target_type" NOT NULL,
	"comment_id" uuid,
	"phrase_id" uuid,
	"user_id" text,
	"voter_hash" text,
	"type" "reaction_type" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "comments" ADD COLUMN "reaction_counts" jsonb DEFAULT '{"love":0,"funny":0,"nostalgia":0}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_comment_id_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_phrase_id_phrases_id_fk" FOREIGN KEY ("phrase_id") REFERENCES "public"."phrases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "reactions_comment_user_unique" ON "reactions" USING btree ("comment_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "reactions_comment_hash_unique" ON "reactions" USING btree ("comment_id","voter_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "reactions_phrase_user_unique" ON "reactions" USING btree ("phrase_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "reactions_phrase_hash_unique" ON "reactions" USING btree ("phrase_id","voter_hash");--> statement-breakpoint
CREATE INDEX "reactions_comment_idx" ON "reactions" USING btree ("comment_id");--> statement-breakpoint
CREATE INDEX "reactions_phrase_idx" ON "reactions" USING btree ("phrase_id");