"use server";

import { sql, eq } from "drizzle-orm";
import {
  getCurrentUserProfile,
  updateUserProgressDb,
  updateTopicMastery,
} from "./userDb";
import {
  quizSessions,
  quizAttempts,
  type NewQuizSession,
  type NewQuizAttempt,
} from "@/lib/db/schema";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db/index";

export async function createQuizSession(): Promise<{ success: boolean; sessionId?: string; error?: string }> {
  try {
    const userProfile = await getCurrentUserProfile();
    
    if (!userProfile) {
      console.log("No authenticated user found");
      return { success: false, error: "Authentication required. Please login first." };
    }

    console.log("User authenticated:", userProfile.userId);
    const sessionId = uuidv4();
    const newSession: NewQuizSession = {
      id: sessionId,
      userId: userProfile.userId,
      startedAt: new Date(),
      totalQuestions: 0,
      correctAnswers: 0,
    };

    await db.insert(quizSessions).values(newSession);
    return { success: true, sessionId };
  } catch (error) {
    console.error("Error creating quiz session:", error);
    return { success: false, error: "Failed to create quiz session" };
  }
}

export async function logQuizAttempt(
  sessionId: string,
  questionId: string,
  userAnswer: string,
  correctAnswer: string,
  isCorrect: boolean,
  timeSpent: number = 30,
  topic?: string,
  difficulty?: string
): Promise<{ success: boolean; error?: string }> {
  try {    
    // Get the user ID from the session instead of current user profile
    const sessionQuery = await db
      .select({ userId: quizSessions.userId })
      .from(quizSessions)
      .where(eq(quizSessions.id, sessionId))
      .limit(1);
    
    if (sessionQuery.length === 0) {
      console.log("Session not found:", sessionId);
      return { success: false, error: "Session not found" };
    }
    
    const userId = sessionQuery[0].userId;
    console.log("Found user for session:", userId);

    // Create quiz attempt record
    const attemptId = uuidv4();
    const newAttempt: NewQuizAttempt = {
      id: attemptId,
      userId: userId,
      sessionId,
      questionId,
      userAnswer,
      correctAnswer,
      isCorrect,
      timeTaken: timeSpent,
      attemptedAt: new Date(),
      topic,
      difficulty,
    };

    await db.insert(quizAttempts).values(newAttempt);
    if (topic) {
      await updateTopicMastery(
        userId,
        topic,
        isCorrect,
        isCorrect ? 100 : 0
      );
      console.log("✅ Topic mastery updated for:", topic);
    }

    return { success: true };
  } catch (error) {
    console.error("Error logging quiz attempt:", error);
    return { success: false, error: "Failed to log attempt" };
  }
}

export async function getWeeklyProgressData(
  userId: string
): Promise<Array<{ day: string; questions: number; accuracy: number }>> {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyData = await db.execute(
      sql`
        SELECT 
          EXTRACT(DOW FROM qa.attempted_at) as day_of_week,
          COUNT(*) as questions,
          ROUND(AVG(CASE WHEN qa.is_correct THEN 100 ELSE 0 END)) as accuracy
        FROM frontend_quiz_attempts qa
        WHERE qa.user_id = ${userId} 
          AND qa.attempted_at >= ${sevenDaysAgo.toISOString()}
        GROUP BY EXTRACT(DOW FROM qa.attempted_at)
        ORDER BY day_of_week
      `
    );

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayMap = new Map();

    (weeklyData.rows as Array<{ day_of_week: number; questions: string; accuracy: string }>).forEach((row) => {
      const dayName = dayNames[row.day_of_week];
      dayMap.set(dayName, {
        questions: Number(row.questions),
        accuracy: Number(row.accuracy) || 0,
      });
    });

    return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
      day,
      questions: dayMap.get(day)?.questions || 0,
      accuracy: dayMap.get(day)?.accuracy || 0,
    }));
  } catch (error) {
    console.error("Error getting weekly progress:", error);
    return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
      day,
      questions: 0,
      accuracy: 0,
    }));
  }
}

// Get performance chart data from frontend tables
export async function getPerformanceChartData(
  userId: string,
  days: number = 30
): Promise<
  Array<{ date: string; accuracy: number; questions: number; avgTime: number }>
> {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const chartData = await db.execute(
      sql`
        SELECT 
          DATE(qa.attempted_at) as date,
          COUNT(*) as questions,
          ROUND(AVG(CASE WHEN qa.is_correct THEN 100 ELSE 0 END)) as accuracy,
          ROUND(AVG(qa.time_taken)) as avg_time
        FROM frontend_quiz_attempts qa
        WHERE qa.user_id = ${userId} 
          AND qa.attempted_at >= ${startDate.toISOString()}
        GROUP BY DATE(qa.attempted_at)
        ORDER BY date
      `
    );

    const dataMap = new Map();
    (
      chartData.rows as Array<{
        date: string;
        questions: string;
        accuracy: string;
        avg_time: string;
      }>
    ).forEach((row) => {
      dataMap.set(row.date, {
        accuracy: Number(row.accuracy) || 0,
        questions: Number(row.questions) || 0,
        avgTime: Number(row.avg_time) || 0,
      });
    });

    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      result.push({
        date: dateStr,
        accuracy: dataMap.get(dateStr)?.accuracy || 0,
        questions: dataMap.get(dateStr)?.questions || 0,
        avgTime: dataMap.get(dateStr)?.avgTime || 0,
      });
    }

    return result;
  } catch (error) {
    console.error("Error getting performance chart data:", error);
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      result.push({
        date: dateStr,
        accuracy: 0,
        questions: 0,
        avgTime: 0,
      });
    }
    return result;
  }
}

// Get user activity from frontend tables
export async function getUserActivityData(
  userId: string
): Promise<
  Array<{
    id: string;
    date: string;
    topic: string;
    score: number;
    questions: number;
    timeSpent: number;
    difficulty: string;
  }>
> {
  try {
    const activityData = await db.execute(
      sql`
        SELECT 
          qs.id,
          qs.completed_at as date,
          qs.score_percentage as score,
          qs.total_questions as questions,
          COALESCE(
            (SELECT qa.topic 
             FROM frontend_quiz_attempts qa 
             WHERE qa.session_id = qs.id 
             GROUP BY qa.topic 
             ORDER BY COUNT(*) DESC 
             LIMIT 1), 
            'Mixed'
          ) as topic,
          qs.time_spent as time_spent,
          'Medium' as difficulty
        FROM frontend_quiz_sessions qs
        WHERE qs.user_id = ${userId} 
          AND qs.completed_at IS NOT NULL
        ORDER BY qs.completed_at DESC
        LIMIT 20
      `
    );

    return (
      activityData.rows as Array<{
        id: string;
        date: string;
        score: string;
        questions: string;
        topic: string;
        time_spent: string;
        difficulty: string;
      }>
    ).map((row) => ({
      id: row.id,
      date: new Date(row.date).toISOString(),
      topic: row.topic || "Mixed",
      score: Math.round(Number(row.score) || 0),
      questions: Number(row.questions) || 0,
      timeSpent: Math.round(Number(row.time_spent) || 0),
      difficulty: row.difficulty || "Medium",
    }));
  } catch (error) {
    console.error("Error getting user activity:", error);
    return [];
  }
}

// Complete a quiz session and update progress
export async function completeQuizSession(
  sessionId: string,
  sessionData: {
    questionsAnswered: number;
    correctAnswers: number;
    totalTimeSpent: number;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log("🏁 Completing quiz session:", { sessionId, sessionData });
    
    // Get the user ID from the session instead of current user profile
    const sessionQuery = await db
      .select({ userId: quizSessions.userId })
      .from(quizSessions)
      .where(eq(quizSessions.id, sessionId))
      .limit(1);
    
    if (sessionQuery.length === 0) {
      console.log("Session not found for completion:", sessionId);
      return { success: false, error: "Session not found" };
    }
    
    const userId = sessionQuery[0].userId;
    console.log("Found user for session completion:", userId);

    const scorePercentage = sessionData.questionsAnswered > 0 
      ? (sessionData.correctAnswers / sessionData.questionsAnswered) * 100 
      : 0;

    await db
      .update(quizSessions)
      .set({
        completedAt: new Date(),
        totalQuestions: sessionData.questionsAnswered,
        correctAnswers: sessionData.correctAnswers,
        scorePercentage: scorePercentage.toFixed(2),
        timeSpent: sessionData.totalTimeSpent,
      })
      .where(eq(quizSessions.id, sessionId));

    // Get current progress
    const currentProgress = await db.execute(
      sql`SELECT * FROM enhanced_user_progress WHERE user_id = ${userId}`
    );

    const progress = currentProgress.rows[0] as {
      total_quizzes?: number;
      total_questions?: number;
      total_correct?: number;
      time_spent?: number;
      xp?: number;
    };

    const newTotalQuizzes = (progress?.total_quizzes || 0) + 1;
    const newTotalQuestions =
      (progress?.total_questions || 0) + sessionData.questionsAnswered;
    const newTotalCorrect =
      (progress?.total_correct || 0) + sessionData.correctAnswers;
    const newAverageScore = (
      (newTotalCorrect / newTotalQuestions) *
      100
    ).toFixed(2);
    const newTimeSpent =
      (progress?.time_spent || 0) + Math.floor(sessionData.totalTimeSpent / 60);
    const newXp =
      (progress?.xp || 0) +
      sessionData.correctAnswers * 10 +
      sessionData.questionsAnswered * 5;
    const newLevel = Math.floor(newXp / 1000) + 1;

    await updateUserProgressDb(userId, {
      totalQuizzes: newTotalQuizzes,
      totalQuestions: newTotalQuestions,
      totalCorrect: newTotalCorrect,
      averageScore: newAverageScore,
      timeSpent: newTimeSpent,
      xp: newXp,
      level: newLevel,
    });
    return { success: true };
  } catch (error) {
    console.error("Error completing quiz session:", error);
    return { success: false, error: "Failed to complete session" };
  }
}
