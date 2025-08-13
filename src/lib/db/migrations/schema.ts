import { pgTable, unique, serial, varchar, integer, numeric, timestamp, jsonb, text, foreignKey, index, json, doublePrecision, uniqueIndex, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const enhancedUserProgress = pgTable("enhanced_user_progress", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id", { length: 255 }).notNull(),
	totalQuizzes: integer("total_quizzes").default(0).notNull(),
	totalCorrect: integer("total_correct").default(0).notNull(),
	totalQuestions: integer("total_questions").default(0).notNull(),
	averageScore: numeric("average_score", { precision: 5, scale:  2 }).default('0').notNull(),
	streakDays: integer("streak_days").default(0).notNull(),
	level: integer().default(1).notNull(),
	xp: integer().default(0).notNull(),
	timeSpent: integer("time_spent").default(0).notNull(),
	lastActiveAt: timestamp("last_active_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("enhanced_user_progress_user_id_unique").on(table.userId),
]);

export const frontendUserSessions = pgTable("frontend_user_sessions", {
	id: serial().primaryKey().notNull(),
	sessionId: varchar("session_id", { length: 255 }).notNull(),
	userId: varchar("user_id", { length: 255 }).notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("frontend_user_sessions_session_id_unique").on(table.sessionId),
]);

export const topicMastery = pgTable("topic_mastery", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id", { length: 255 }).notNull(),
	topicName: varchar("topic_name", { length: 100 }).notNull(),
	questionsAnswered: integer("questions_answered").default(0).notNull(),
	correctAnswers: integer("correct_answers").default(0).notNull(),
	averageScore: numeric("average_score", { precision: 5, scale:  2 }).default('0').notNull(),
	masteryLevel: numeric("mastery_level", { precision: 5, scale:  2 }).default('0').notNull(),
	lastAttempt: timestamp("last_attempt", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
});

export const userAchievements = pgTable("user_achievements", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id", { length: 255 }).notNull(),
	achievementType: varchar("achievement_type", { length: 100 }).notNull(),
	achievementData: jsonb("achievement_data"),
	unlockedAt: timestamp("unlocked_at", { mode: 'string' }).defaultNow().notNull(),
});

export const userProfiles = pgTable("user_profiles", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id", { length: 255 }).notNull(),
	email: varchar({ length: 255 }).notNull(),
	name: varchar({ length: 255 }).notNull(),
	passwordHash: varchar("password_hash", { length: 255 }),
	avatar: text(),
	preferences: jsonb(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("user_profiles_user_id_unique").on(table.userId),
	unique("user_profiles_email_unique").on(table.email),
]);

export const chatConversations = pgTable("chat_conversations", {
	id: serial().primaryKey().notNull(),
	userId: varchar("user_id", { length: 255 }).notNull(),
	sessionId: varchar("session_id", { length: 255 }).notNull(),
	title: varchar({ length: 255 }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
	id: serial().primaryKey().notNull(),
	conversationId: integer("conversation_id").notNull(),
	role: varchar({ length: 20 }).notNull(),
	content: text().notNull(),
	metadata: jsonb(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.conversationId],
			foreignColumns: [chatConversations.id],
			name: "chat_messages_conversation_id_chat_conversations_id_fk"
		}).onDelete("cascade"),
]);

export const questions = pgTable("questions", {
	id: varchar().primaryKey().notNull(),
	topic: varchar(),
	difficulty: varchar(),
	question: text(),
	choices: json(),
	correctAnswer: text("correct_answer"),
	explanation: text(),
	subtopic: varchar(),
	formulaUsed: text("formula_used"),
	keywords: json(),
	losReference: varchar("los_reference"),
	createdAt: timestamp("created_at", { mode: 'string' }),
	updatedAt: timestamp("updated_at", { mode: 'string' }),
	timesAsked: integer("times_asked"),
	timesCorrect: integer("times_correct"),
	avgTimeTaken: doublePrecision("avg_time_taken"),
}, (table) => [
	index("ix_questions_difficulty").using("btree", table.difficulty.asc().nullsLast().op("text_ops")),
	index("ix_questions_topic").using("btree", table.topic.asc().nullsLast().op("text_ops")),
]);

export const chatSessions = pgTable("chat_sessions", {
	id: varchar().primaryKey().notNull(),
	userSessionId: varchar("user_session_id"),
	message: text(),
	response: text(),
	contextUsed: json("context_used"),
	createdAt: timestamp("created_at", { mode: 'string' }),
	responseTime: doublePrecision("response_time"),
}, (table) => [
	index("ix_chat_sessions_user_session_id").using("btree", table.userSessionId.asc().nullsLast().op("text_ops")),
]);

export const systemAnalytics = pgTable("system_analytics", {
	id: serial().primaryKey().notNull(),
	metricName: varchar("metric_name"),
	metricValue: doublePrecision("metric_value"),
	metricMetadata: json("metric_metadata"),
	recordedAt: timestamp("recorded_at", { mode: 'string' }),
}, (table) => [
	index("ix_system_analytics_metric_name").using("btree", table.metricName.asc().nullsLast().op("text_ops")),
]);

export const users = pgTable("users", {
	id: varchar().primaryKey().notNull(),
	sessionId: varchar("session_id"),
	createdAt: timestamp("created_at", { mode: 'string' }),
	lastActive: timestamp("last_active", { mode: 'string' }),
}, (table) => [
	uniqueIndex("ix_users_session_id").using("btree", table.sessionId.asc().nullsLast().op("text_ops")),
]);

export const quizSessions = pgTable("quiz_sessions", {
	id: varchar().primaryKey().notNull(),
	userId: varchar("user_id"),
	startedAt: timestamp("started_at", { mode: 'string' }),
	completedAt: timestamp("completed_at", { mode: 'string' }),
	totalQuestions: integer("total_questions"),
	correctAnswers: integer("correct_answers"),
	scorePercentage: doublePrecision("score_percentage"),
	sessionData: json("session_data"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "quiz_sessions_user_id_fkey"
		}),
]);

export const quizAttempts = pgTable("quiz_attempts", {
	id: varchar().primaryKey().notNull(),
	userId: varchar("user_id"),
	sessionId: varchar("session_id"),
	questionId: varchar("question_id"),
	userAnswer: text("user_answer"),
	correctAnswer: text("correct_answer"),
	isCorrect: boolean("is_correct"),
	timeTaken: integer("time_taken"),
	attemptedAt: timestamp("attempted_at", { mode: 'string' }),
	explanationRequested: boolean("explanation_requested"),
}, (table) => [
	index("ix_quiz_attempts_question_id").using("btree", table.questionId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "quiz_attempts_user_id_fkey"
		}),
	foreignKey({
			columns: [table.sessionId],
			foreignColumns: [quizSessions.id],
			name: "quiz_attempts_session_id_fkey"
		}),
]);
