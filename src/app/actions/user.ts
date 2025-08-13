"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createUser,
  getCurrentUserProfile,
  loginUserProfile,
  logoutUserProfile,
  getUserProgressFromDb,
  getTopicMasteryForUser,
  updateUserProgressDb,
  updateTopicMastery,
} from "./userDb";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db/index";

// Types for user management
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  lastLogin?: Date;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  difficulty: "Easy" | "Medium" | "Hard";
  topics: string[];
  dailyGoal: number;
  notifications: boolean;
}

export interface UserStats {
  totalQuizzes: number;
  questionsAnswered: number;
  correctAnswers: number;
  accuracy: number;
  streak: number;
  timeSpent: number; // minutes
  topicsStudied: number;
  level: number;
  xp: number;
  nextLevelXp: number;
  weeklyProgress: Array<{ day: string; questions: number; accuracy: number }>;
  monthlyProgress: Array<{ month: string; quizzes: number; avgScore: number }>;
}

export interface UserActivity {
  id: string;
  date: string;
  topic: string;
  score: number;
  questions: number;
  timeSpent: number;
  difficulty: string;
}

export interface TopicMastery {
  name: string;
  mastery: number;
  questionsAnswered: number;
  averageScore: number;
  lastAttempt: string;
  strength: "weak" | "average" | "strong";
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  progress?: number;
  target?: number;
}

// Session management
export async function createUserSession(userId: string): Promise<void> {
  const cookieStore = await cookies();

  const sessionToken = `session_${userId}_${Date.now()}`;

  cookieStore.set("user_session", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });

  cookieStore.set("user_id", userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
}

export async function getUserSession(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("user_id")?.value || null;
}

export async function clearUserSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("user_session");
  cookieStore.delete("user_id");
}

// User authentication
export async function loginUser(
  email: string,
  password: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const result = await loginUserProfile(email, password);

    if (result?.success && result.userProfile) {
      const user: User = {
        id: result.userProfile.userId,
        email: result.userProfile.email,
        name: result.userProfile.name,
        createdAt: new Date(result.userProfile.createdAt),
        lastLogin: new Date(),
      };

      await createUserSession(user.id);
      return { success: true, user };
    } else {
      return { success: false, error: result?.error || "Invalid credentials" };
    }
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: "Login failed" };
  }
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {

    const hashedPassword = await bcrypt.hash(password, 10);

    const userId = await createUser(name, email, hashedPassword);

    if (userId) {
      const user: User = {
        id: userId,
        email,
        name,
        createdAt: new Date(),
        lastLogin: new Date(),
      };

      await createUserSession(user.id);
      return { success: true, user };
    } else {
      return { success: false, error: "Registration failed" };
    }
  } catch (error) {
    console.error("Registration error:", error);
    if (error instanceof Error && error.message.includes("already exists")) {
      return { success: false, error: "Email already exists" };
    }

    return { success: false, error: "Registration failed" };
  }
}

export async function logoutUser(): Promise<void> {
  await logoutUserProfile();
  await clearUserSession();
  redirect("/login");
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    let userProfile = await getCurrentUserProfile();

    if (!userProfile) {
      const recentUsers = await db.execute(
        sql`
          SELECT * FROM user_profiles 
          ORDER BY created_at DESC 
          LIMIT 1
        `
      );

      if (recentUsers.rows.length > 0) {
        userProfile = recentUsers.rows[0] as any;
      } else {
        return null;
      }
    }

    return {
      id: userProfile!.userId,
      email: userProfile!.email,
      name: userProfile!.name,
      createdAt: new Date(userProfile!.createdAt),
      lastLogin: new Date(userProfile!.updatedAt),
      preferences: (userProfile!.preferences as UserPreferences) || {
        difficulty: "Medium",
        topics: [],
        dailyGoal: 10,
        notifications: true,
      },
    };
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}

// Fetch user statistics - use real database data
export async function getUserStats(): Promise<UserStats> {
  try {
    let userProfile = await getCurrentUserProfile();
    if (!userProfile) {
      console.log("No authenticated user, looking for recent user...");
      const recentUsers = await db.execute(
        sql`
          SELECT * FROM user_profiles 
          ORDER BY created_at DESC 
          LIMIT 1
        `
      );

      if (recentUsers.rows.length > 0) {
        userProfile = recentUsers.rows[0] as any;
        console.log("Found recent user:", userProfile!.userId);
      } else {
        throw new Error("No user data available");
      }
    }

    const progress = await getUserProgressFromDb(userProfile!.userId);
    const currentStreak = await calculateCurrentStreak(userProfile!.userId);

    // Check if there's any quiz data in the frontend tables
    const frontendDataCheck = await db.execute(
      sql`
        SELECT 
          COUNT(DISTINCT qs.id) as total_sessions,
          COUNT(qa.id) as total_attempts,
          SUM(CASE WHEN qa.is_correct THEN 1 ELSE 0 END) as correct_attempts
        FROM frontend_quiz_sessions qs
        LEFT JOIN frontend_quiz_attempts qa ON qs.id = qa.session_id
        WHERE qs.user_id = ${userProfile!.userId}
      `
    );

    const frontendStats = (
      frontendDataCheck.rows as Array<{
        total_sessions: string;
        total_attempts: string;
        correct_attempts: string;
      }>
    )[0];

    if (!progress) {
      const totalSessions = Number(frontendStats?.total_sessions) || 0;
      const totalAttempts = Number(frontendStats?.total_attempts) || 0;
      const correctAttempts = Number(frontendStats?.correct_attempts) || 0;

      return {
        totalQuizzes: totalSessions,
        questionsAnswered: totalAttempts,
        correctAnswers: correctAttempts,
        accuracy:
          totalAttempts > 0
            ? Math.round((correctAttempts / totalAttempts) * 100 * 10) / 10
            : 0,
        streak: currentStreak,
        timeSpent: 0,
        topicsStudied: 0,
        level: 1,
        xp: correctAttempts * 10,
        nextLevelXp: 1000,
        weeklyProgress: await getWeeklyProgress(userProfile!.userId),
        monthlyProgress: await getMonthlyProgress(userProfile!.userId),
      };
    }

    const accuracy =
      progress.totalQuestions > 0
        ? (progress.totalCorrect / progress.totalQuestions) * 100
        : 0;
    const topicMastery = await getTopicMasteryForUser(userProfile!.userId);

    return {
      totalQuizzes: progress.totalQuizzes,
      questionsAnswered: progress.totalQuestions,
      correctAnswers: progress.totalCorrect,
      accuracy: Math.round(accuracy * 10) / 10,
      streak: currentStreak,
      timeSpent: progress.timeSpent,
      topicsStudied: topicMastery.length,
      level: progress.level,
      xp: progress.xp,
      nextLevelXp: progress.level * 1000, // Simple calculation
      weeklyProgress: await getWeeklyProgress(userProfile!.userId),
      monthlyProgress: await getMonthlyProgress(userProfile!.userId),
    };
  } catch (error) {
    console.error("Error getting user stats:", error);
    // Return default stats on error
    return {
      totalQuizzes: 0,
      questionsAnswered: 0,
      correctAnswers: 0,
      accuracy: 0,
      streak: 0,
      timeSpent: 0,
      topicsStudied: 0,
      level: 1,
      xp: 0,
      nextLevelXp: 1000,
      weeklyProgress: [],
      monthlyProgress: [],
    };
  }
}

// Helper function to calculate current streak
async function calculateCurrentStreak(userId: string): Promise<number> {
  try {

    // Get recent attempts ordered by time
    const recentAttempts = await db.execute(
      sql`
        SELECT is_correct, attempted_at
        FROM frontend_quiz_attempts
        WHERE user_id = ${userId}
        ORDER BY attempted_at DESC
        LIMIT 100
      `
    );

    let streak = 0;
    for (const attempt of recentAttempts.rows as Array<{
      is_correct: boolean;
      attempted_at: string;
    }>) {
      if (attempt.is_correct) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error("Error calculating current streak:", error);
    return 0;
  }
}

// Fetch user activity - use real database data
export async function getUserActivity(): Promise<UserActivity[]> {
  try {
    let userProfile = await getCurrentUserProfile();

    // If no authenticated user, try to find the most recent user
    if (!userProfile) {
      const recentUsers = await db.execute(
        sql`
          SELECT * FROM user_profiles 
          ORDER BY created_at DESC 
          LIMIT 1
        `
      );

      if (recentUsers.rows.length > 0) {
        userProfile = recentUsers.rows[0] as any;
      } else {
        return [];
      }
    }

    const { getUserActivityData } = await import("./analytics");
    return await getUserActivityData(userProfile!.userId);
  } catch (error) {
    console.error("Error getting user activity:", error);
    return [];
  }
}

// Fetch topic mastery - use real database data
export async function getTopicMastery(): Promise<TopicMastery[]> {
  try {
    const userProfile = await getCurrentUserProfile();
    if (!userProfile) {
      return [];
    }

    const masteryData = await getTopicMasteryForUser(userProfile.userId);

    return masteryData.map((topic) => ({
      name: topic.topicName,
      mastery: Math.round(parseFloat(topic.masteryLevel)),
      questionsAnswered: topic.questionsAnswered,
      averageScore: Math.round(parseFloat(topic.averageScore)),
      lastAttempt: topic.lastAttempt.toISOString(),
      strength:
        parseFloat(topic.masteryLevel) >= 80
          ? "strong"
          : parseFloat(topic.masteryLevel) >= 60
          ? "average"
          : "weak",
    }));
  } catch (error) {
    console.error("Error getting topic mastery:", error);
    return [];
  }
}

// Fetch user achievements - placeholder for now
export async function getUserAchievements(): Promise<Achievement[]> {
  try {
    const stats = await getUserStats();

    // Generate achievements based on real stats
    const achievements: Achievement[] = [
      {
        id: "1",
        name: "First Steps",
        description: "Complete your first quiz",
        icon: "🏁",
        unlockedAt: stats.totalQuizzes > 0 ? new Date() : undefined,
      },
      {
        id: "2",
        name: "Quiz Master",
        description: "Complete 10 quizzes",
        icon: "🏆",
        unlockedAt: stats.totalQuizzes >= 10 ? new Date() : undefined,
        progress: stats.totalQuizzes,
        target: 10,
      },
      {
        id: "3",
        name: "Perfectionist",
        description: "Get 100% accuracy on a quiz",
        icon: "🎯",
        unlockedAt:
          stats.accuracy === 100 && stats.questionsAnswered > 0
            ? new Date()
            : undefined,
      },
      {
        id: "4",
        name: "Knowledge Seeker",
        description: "Answer 100 questions",
        icon: "📚",
        unlockedAt: stats.questionsAnswered >= 100 ? new Date() : undefined,
        progress: stats.questionsAnswered,
        target: 100,
      },
      {
        id: "5",
        name: "Level Up",
        description: "Reach level 5",
        icon: "⭐",
        unlockedAt: stats.level >= 5 ? new Date() : undefined,
        progress: stats.level,
        target: 5,
      },
    ];

    return achievements;
  } catch (error) {
    console.error("Error getting achievements:", error);
    return [];
  }
}

// Helper functions for analytics - now using real database queries
async function getWeeklyProgress(
  userId: string
): Promise<Array<{ day: string; questions: number; accuracy: number }>> {
  try {
    // Get the last 7 days of quiz attempts from the backend database
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyData = await db.execute(
      sql`
        SELECT 
          EXTRACT(DOW FROM qa.attempted_at) as day_of_week,
          COUNT(*) as questions,
          ROUND(AVG(CASE WHEN qa.is_correct THEN 100 ELSE 0 END)) as accuracy
        FROM quiz_attempts qa
        WHERE qa.user_id = ${userId} 
          AND qa.attempted_at >= ${sevenDaysAgo.toISOString()}
        GROUP BY EXTRACT(DOW FROM qa.attempted_at)
        ORDER BY day_of_week
      `
    );

    // Map day numbers to day names
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayMap = new Map();

    (
      weeklyData.rows as Array<{
        day_of_week: number;
        questions: string;
        accuracy: string;
      }>
    ).forEach((row) => {
      const dayName = dayNames[row.day_of_week];
      dayMap.set(dayName, {
        questions: Number(row.questions),
        accuracy: Number(row.accuracy) || 0,
      });
    });

    // Return all 7 days, filling in missing days with 0
    return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
      day,
      questions: dayMap.get(day)?.questions || 0,
      accuracy: dayMap.get(day)?.accuracy || 0,
    }));
  } catch (error) {
    console.error("Error getting weekly progress:", error);
    return [];
  }
}

async function getMonthlyProgress(
  userId: string
): Promise<Array<{ month: string; quizzes: number; avgScore: number }>> {
  try {
    // Get the last 6 months of quiz sessions from the backend database
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyData = await db.execute(
      sql`
        SELECT 
          TO_CHAR(qs.completed_at, 'Mon YYYY') as month,
          COUNT(*) as quizzes,
          ROUND(AVG(qs.score_percentage)) as avg_score
        FROM quiz_sessions qs
        WHERE qs.user_id = ${userId} 
          AND qs.completed_at >= ${sixMonthsAgo.toISOString()}
          AND qs.completed_at IS NOT NULL
        GROUP BY TO_CHAR(qs.completed_at, 'Mon YYYY'), DATE_TRUNC('month', qs.completed_at)
        ORDER BY DATE_TRUNC('month', qs.completed_at)
      `
    );

    if (monthlyData.rows.length === 0) {
      // Return empty array if no data
      return [];
    }

    return (
      monthlyData.rows as Array<{
        month: string;
        quizzes: string;
        avg_score: string;
      }>
    ).map((row) => ({
      month: row.month,
      quizzes: Number(row.quizzes),
      avgScore: Number(row.avg_score) || 0,
    }));
  } catch (error) {
    console.error("Error getting monthly progress:", error);
    return [];
  }
}

// Get performance chart data for recharts
export async function getPerformanceChartData(
  days: number = 30
): Promise<
  Array<{ date: string; accuracy: number; questions: number; avgTime: number }>
> {
  try {
    const userProfile = await getCurrentUserProfile();
    if (!userProfile) {
      console.log("No user profile found for chart data");
      return [];
    }

    // Get real data from the backend database
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const chartData = await db.execute(
      sql`
        SELECT 
          DATE(qa.attempted_at) as date,
          COUNT(*) as questions,
          ROUND(AVG(CASE WHEN qa.is_correct THEN 100 ELSE 0 END)) as accuracy,
          ROUND(AVG(qa.time_taken)) as avg_time
        FROM quiz_attempts qa
        WHERE qa.user_id = ${userProfile.userId} 
          AND qa.attempted_at >= ${startDate.toISOString()}
        GROUP BY DATE(qa.attempted_at)
        ORDER BY date
      `
    );

    // If no data, return empty data for all days
    if (chartData.rows.length === 0) {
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
    return [];
  }
}

// Get topic performance data for charts
export async function getTopicPerformanceData(): Promise<
  Array<{ topic: string; accuracy: number; questions: number; mastery: number }>
> {
  try {
    const userProfile = await getCurrentUserProfile();
    if (!userProfile) {
      return [];
    }

    const topicMastery = await getTopicMasteryForUser(userProfile.userId);

    if (topicMastery.length === 0) {
      return [];
    }

    return topicMastery.map((topic) => ({
      topic: topic.topicName,
      accuracy: Math.round(parseFloat(topic.averageScore)),
      questions: topic.questionsAnswered,
      mastery: Math.round(parseFloat(topic.masteryLevel)),
    }));
  } catch (error) {
    console.error("Error getting topic performance data:", error);
    return [];
  }
}

export async function syncQuizProgress(
  questionId: string,
  isCorrect: boolean,
  timeSpent?: number,
  topic?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userProfile = await getCurrentUserProfile();
    if (!userProfile) {
      return { success: false, error: "User not authenticated" };
    }

    // Update user progress in frontend database
    const currentProgress = await getUserProgressFromDb(userProfile.userId);

    const newTotalQuestions = (currentProgress?.totalQuestions || 0) + 1;
    const newTotalCorrect =
      (currentProgress?.totalCorrect || 0) + (isCorrect ? 1 : 0);
    const newAverageScore = (
      (newTotalCorrect / newTotalQuestions) *
      100
    ).toFixed(2);
    const newTimeSpent = (currentProgress?.timeSpent || 0) + (timeSpent || 0);
    const newXp = (currentProgress?.xp || 0) + (isCorrect ? 10 : 5); // 10 XP for correct, 5 for attempt
    const newLevel = Math.floor(newXp / 1000) + 1;

    await updateUserProgressDb(userProfile.userId, {
      totalQuestions: newTotalQuestions,
      totalCorrect: newTotalCorrect,
      averageScore: newAverageScore,
      timeSpent: newTimeSpent,
      xp: newXp,
      level: newLevel,
    });

    if (topic) {
      const score = isCorrect ? 100 : 0;
      await updateTopicMastery(userProfile.userId, topic, isCorrect, score);
    }

    return { success: true };
  } catch (error) {
    console.error("Error syncing quiz progress:", error);
    return { success: false, error: "Failed to sync progress" };
  }
}

export async function completeQuizSession(sessionData: {
  questionsAnswered: number;
  correctAnswers: number;
  totalTimeSpent: number;
  topics: string[];
}): Promise<{ success: boolean; error?: string }> {
  try {
    const userProfile = await getCurrentUserProfile();
    if (!userProfile) {
      return { success: false, error: "User not authenticated" };
    }

    const currentProgress = await getUserProgressFromDb(userProfile.userId);

    const newTotalQuizzes = (currentProgress?.totalQuizzes || 0) + 1;
    const newTotalQuestions =
      (currentProgress?.totalQuestions || 0) + sessionData.questionsAnswered;
    const newTotalCorrect =
      (currentProgress?.totalCorrect || 0) + sessionData.correctAnswers;
    const newAverageScore = (
      (newTotalCorrect / newTotalQuestions) *
      100
    ).toFixed(2);
    const newTimeSpent =
      (currentProgress?.timeSpent || 0) +
      Math.floor(sessionData.totalTimeSpent / 60); // Convert to minutes
    const newXp =
      (currentProgress?.xp || 0) +
      sessionData.correctAnswers * 10 +
      sessionData.questionsAnswered * 5;
    const newLevel = Math.floor(newXp / 1000) + 1;

    await updateUserProgressDb(userProfile.userId, {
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

// Update user preferences
export async function updateUserPreferences(
  preferences: UserPreferences
): Promise<{ success: boolean; error?: string }> {
  try {
    const userProfile = await getCurrentUserProfile();
    if (!userProfile) {
      return { success: false, error: "User not authenticated" };
    }

    // TODO(ary): Implement preference updates in database
    return { success: true };
  } catch (error) {
    console.error("Error updating preferences:", error);
    return { success: false, error: "Failed to update preferences" };
  }
}
