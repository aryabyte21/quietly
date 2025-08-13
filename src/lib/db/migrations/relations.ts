import { relations } from "drizzle-orm/relations";
import { chatConversations, chatMessages, users, quizSessions, quizAttempts } from "./schema";

export const chatMessagesRelations = relations(chatMessages, ({one}) => ({
	chatConversation: one(chatConversations, {
		fields: [chatMessages.conversationId],
		references: [chatConversations.id]
	}),
}));

export const chatConversationsRelations = relations(chatConversations, ({many}) => ({
	chatMessages: many(chatMessages),
}));

export const quizSessionsRelations = relations(quizSessions, ({one, many}) => ({
	user: one(users, {
		fields: [quizSessions.userId],
		references: [users.id]
	}),
	quizAttempts: many(quizAttempts),
}));

export const usersRelations = relations(users, ({many}) => ({
	quizSessions: many(quizSessions),
	quizAttempts: many(quizAttempts),
}));

export const quizAttemptsRelations = relations(quizAttempts, ({one}) => ({
	user: one(users, {
		fields: [quizAttempts.userId],
		references: [users.id]
	}),
	quizSession: one(quizSessions, {
		fields: [quizAttempts.sessionId],
		references: [quizSessions.id]
	}),
}));