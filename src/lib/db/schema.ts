import { pgTable, serial, varchar, text, timestamp, integer, boolean, jsonb, uuid, decimal } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enhanced user profiles table (extends the backend's users table)
export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull().unique(), 
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }), 
  avatar: text('avatar'),
  preferences: jsonb('preferences'), 
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// User sessions table for frontend session management
export const frontendUserSessions = pgTable('frontend_user_sessions', {
  id: serial('id').primaryKey(),
  sessionId: varchar('session_id', { length: 255 }).notNull().unique(),
  userId: varchar('user_id', { length: 255 }).notNull(), 
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Enhanced user progress table
export const enhancedUserProgress = pgTable('enhanced_user_progress', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull().unique(), 
  totalQuizzes: integer('total_quizzes').default(0).notNull(),
  totalCorrect: integer('total_correct').default(0).notNull(),
  totalQuestions: integer('total_questions').default(0).notNull(),
  averageScore: decimal('average_score', { precision: 5, scale: 2 }).default('0').notNull(),
  streakDays: integer('streak_days').default(0).notNull(),
  level: integer('level').default(1).notNull(),
  xp: integer('xp').default(0).notNull(),
  timeSpent: integer('time_spent').default(0).notNull(), 
  lastActiveAt: timestamp('last_active_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Chat conversations table
export const chatConversations = pgTable('chat_conversations', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(), 
  sessionId: varchar('session_id', { length: 255 }).notNull(),
  title: varchar('title', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Chat messages table
export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id').references(() => chatConversations.id, { onDelete: 'cascade' }).notNull(),
  role: varchar('role', { length: 20 }).notNull(), 
  content: text('content').notNull(),
  metadata: jsonb('metadata'), 
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// User achievements table
export const userAchievements = pgTable('user_achievements', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(), 
  achievementType: varchar('achievement_type', { length: 100 }).notNull(), 
  achievementData: jsonb('achievement_data'), 
  unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
});

// Topic mastery tracking
export const topicMastery = pgTable('topic_mastery', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(), 
  topicName: varchar('topic_name', { length: 100 }).notNull(),
  questionsAnswered: integer('questions_answered').default(0).notNull(),
  correctAnswers: integer('correct_answers').default(0).notNull(),
  averageScore: decimal('average_score', { precision: 5, scale: 2 }).default('0').notNull(),
  masteryLevel: decimal('mastery_level', { precision: 5, scale: 2 }).default('0').notNull(), 
  lastAttempt: timestamp('last_attempt').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Quiz sessions table (moved from backend)
export const quizSessions = pgTable('frontend_quiz_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
  totalQuestions: integer('total_questions').default(0).notNull(),
  correctAnswers: integer('correct_answers').default(0).notNull(),
  scorePercentage: decimal('score_percentage', { precision: 5, scale: 2 }),
  timeSpent: integer('time_spent'), // in seconds
});

// Quiz attempts table (moved from backend)
export const quizAttempts = pgTable('frontend_quiz_attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  sessionId: uuid('session_id').references(() => quizSessions.id, { onDelete: 'cascade' }),
  questionId: varchar('question_id', { length: 255 }).notNull(),
  userAnswer: text('user_answer').notNull(),
  correctAnswer: text('correct_answer').notNull(),
  isCorrect: boolean('is_correct').notNull(),
  timeTaken: integer('time_taken'), // in seconds
  attemptedAt: timestamp('attempted_at').defaultNow().notNull(),
  topic: varchar('topic', { length: 100 }),
  difficulty: varchar('difficulty', { length: 50 }),
});

// Relations
export const userProfilesRelations = relations(userProfiles, ({ many }) => ({
  sessions: many(frontendUserSessions),
  progress: many(enhancedUserProgress),
  chatConversations: many(chatConversations),
  achievements: many(userAchievements),
  topicMastery: many(topicMastery),
}));

export const frontendUserSessionsRelations = relations(frontendUserSessions, ({ one }) => ({
  userProfile: one(userProfiles, {
    fields: [frontendUserSessions.userId],
    references: [userProfiles.userId],
  }),
}));

export const enhancedUserProgressRelations = relations(enhancedUserProgress, ({ one }) => ({
  userProfile: one(userProfiles, {
    fields: [enhancedUserProgress.userId],
    references: [userProfiles.userId],
  }),
}));

export const chatConversationsRelations = relations(chatConversations, ({ one, many }) => ({
  userProfile: one(userProfiles, {
    fields: [chatConversations.userId],
    references: [userProfiles.userId],
  }),
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  conversation: one(chatConversations, {
    fields: [chatMessages.conversationId],
    references: [chatConversations.id],
  }),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  userProfile: one(userProfiles, {
    fields: [userAchievements.userId],
    references: [userProfiles.userId],
  }),
}));

export const topicMasteryRelations = relations(topicMastery, ({ one }) => ({
  userProfile: one(userProfiles, {
    fields: [topicMastery.userId],
    references: [userProfiles.userId],
  }),
}));

export const quizSessionsRelations = relations(quizSessions, ({ one, many }) => ({
  userProfile: one(userProfiles, {
    fields: [quizSessions.userId],
    references: [userProfiles.userId],
  }),
  attempts: many(quizAttempts),
}));

export const quizAttemptsRelations = relations(quizAttempts, ({ one }) => ({
  userProfile: one(userProfiles, {
    fields: [quizAttempts.userId],
    references: [userProfiles.userId],
  }),
  session: one(quizSessions, {
    fields: [quizAttempts.sessionId],
    references: [quizSessions.id],
  }),
}));

// Export types
export type UserProfile = typeof userProfiles.$inferSelect;
export type NewUserProfile = typeof userProfiles.$inferInsert;
export type FrontendUserSession = typeof frontendUserSessions.$inferSelect;
export type EnhancedUserProgress = typeof enhancedUserProgress.$inferSelect;
export type NewEnhancedUserProgress = typeof enhancedUserProgress.$inferInsert;
export type ChatConversation = typeof chatConversations.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type TopicMastery = typeof topicMastery.$inferSelect;
export type QuizSession = typeof quizSessions.$inferSelect;
export type NewQuizSession = typeof quizSessions.$inferInsert;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type NewQuizAttempt = typeof quizAttempts.$inferInsert;
