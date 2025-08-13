CREATE TABLE "frontend_quiz_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"session_id" uuid,
	"question_id" varchar(255) NOT NULL,
	"user_answer" text NOT NULL,
	"correct_answer" text NOT NULL,
	"is_correct" boolean NOT NULL,
	"time_taken" integer,
	"attempted_at" timestamp DEFAULT now() NOT NULL,
	"topic" varchar(100),
	"difficulty" varchar(50)
);
--> statement-breakpoint
CREATE TABLE "frontend_quiz_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"total_questions" integer DEFAULT 0 NOT NULL,
	"correct_answers" integer DEFAULT 0 NOT NULL,
	"score_percentage" numeric(5, 2),
	"time_spent" integer
);
--> statement-breakpoint
ALTER TABLE "frontend_quiz_attempts" ADD CONSTRAINT "frontend_quiz_attempts_session_id_frontend_quiz_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."frontend_quiz_sessions"("id") ON DELETE cascade ON UPDATE no action;