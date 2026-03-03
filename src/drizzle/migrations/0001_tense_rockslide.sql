CREATE TABLE IF NOT EXISTS "user_availability" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"day_of_week" "day" NOT NULL,
	"avail_range" "timerange" NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "user_availability" ADD CONSTRAINT "user_availability_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
