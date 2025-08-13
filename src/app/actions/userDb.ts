'use server';

import { eq, and, desc, sql } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

import { 
  userProfiles, 
  frontendUserSessions, 
  enhancedUserProgress,
  topicMastery,
  type UserProfile,
} from '@/lib/db/schema';

async function getDb() {
  const { db } = await import('@/lib/db/index');
  return db;
}

export async function createUser(name: string, email: string, hashedPassword: string): Promise<string | null> {
  try {
    const db = await getDb();
    const userId = uuidv4();
    
    const existingUser = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      throw new Error('User already exists');
    }

    await db
      .insert(userProfiles)
      .values({
        userId,
        name,
        email,
        avatar: null,
        preferences: {},
        passwordHash: hashedPassword,
      })
      .returning();

    await db.insert(enhancedUserProgress).values({
      userId,
      totalQuizzes: 0,
      totalCorrect: 0,
      totalQuestions: 0,
      averageScore: '0',
      streakDays: 0,
      level: 1,
      xp: 0,
      timeSpent: 0,
    });

    return userId;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

export async function loginUserProfile(email: string, password: string): Promise<{ success: boolean; userProfile?: UserProfile; error?: string }> {
  try {
    const db = await getDb();
    const [user] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.email, email))
      .limit(1);

    if (!user || !user.passwordHash) {
      return { success: false, error: 'Invalid credentials' };
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return { success: false, error: 'Invalid credentials' };
    }

    const sessionId = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await db.insert(frontendUserSessions).values({
      sessionId,
      userId: user.userId,
      expiresAt,
    });

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('frontend_session_id', sessionId, {
      expires: expiresAt,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return { success: true, userProfile: user };
  } catch (error) {
    console.error('Error logging in user:', error);
    return { success: false, error: 'Login failed' };
  }
}

export async function getCurrentUserProfile() {
  try {
    const db = await getDb();
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('frontend_session_id')?.value;
    
    if (!sessionId) {
      return null;
    }

    const [session] = await db
      .select({
        userProfile: userProfiles,
        session: frontendUserSessions,
      })
      .from(frontendUserSessions)
      .innerJoin(userProfiles, eq(frontendUserSessions.userId, userProfiles.userId))
      .where(eq(frontendUserSessions.sessionId, sessionId))
      .limit(1);

    if (!session || new Date() > session.session.expiresAt) {
      return null;
    }

    return session.userProfile;
  } catch (error) {
    console.error('Error getting current user profile:', error);
    return null;
  }
}

export async function logoutUserProfile(): Promise<void> {
  try {
    const db = await getDb();
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('frontend_session_id')?.value;
    
    if (sessionId) {
      await db
        .delete(frontendUserSessions)
        .where(eq(frontendUserSessions.sessionId, sessionId));
    }

    cookieStore.delete('frontend_session_id');
  } catch (error) {
    console.error('Error logging out user:', error);
  }
}

export async function getUserProgressFromDb(userId: string) {
  try {
    const db = await getDb();
    const [progress] = await db
      .select()
      .from(enhancedUserProgress)
      .where(eq(enhancedUserProgress.userId, userId))
      .limit(1);

    return progress || null;
  } catch (error) {
    console.error('Error fetching user progress:', error);
    return null;
  }
}

export async function updateUserProgressDb(
  userId: string,
  updates: {
    totalQuizzes?: number;
    totalCorrect?: number;
    totalQuestions?: number;
    averageScore?: string;
    streakDays?: number;
    level?: number;
    xp?: number;
    timeSpent?: number;
  }
) {
  try {
    const db = await getDb();
    const [updatedProgress] = await db
      .update(enhancedUserProgress)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(enhancedUserProgress.userId, userId))
      .returning();

    return updatedProgress;
  } catch (error) {
    console.error('Error updating user progress:', error);
    throw error;
  }
}

export async function getTopicMasteryForUser(userId: string) {
  try {
    const db = await getDb();
    const masteryData = await db
      .select()
      .from(topicMastery)
      .where(eq(topicMastery.userId, userId))
      .orderBy(desc(topicMastery.lastAttempt));

    return masteryData;
  } catch (error) {
    console.error('Error fetching topic mastery data:', error);
    return [];
  }
}

export async function updateTopicMastery(
  userId: string,
  topicName: string,
  isCorrect: boolean,
  score: number
) {
  try {
    const db = await getDb();
    // Check if topic mastery record exists
    const [existingRecord] = await db
      .select()
      .from(topicMastery)
      .where(and(
        eq(topicMastery.userId, userId),
        eq(topicMastery.topicName, topicName)
      ))
      .limit(1);

    if (existingRecord) {
      // Update existing record
      const newQuestionsAnswered = existingRecord.questionsAnswered + 1;
      const newCorrectAnswers = existingRecord.correctAnswers + (isCorrect ? 1 : 0);
      const newAverageScore = ((parseFloat(existingRecord.averageScore) * existingRecord.questionsAnswered) + score) / newQuestionsAnswered;
      await db
        .update(topicMastery)
        .set({
          questionsAnswered: newQuestionsAnswered,
          correctAnswers: newCorrectAnswers,
          averageScore: newAverageScore.toFixed(2),
          masteryLevel: (newCorrectAnswers / newQuestionsAnswered * 100).toFixed(2),
          lastAttempt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(
          eq(topicMastery.userId, userId),
          eq(topicMastery.topicName, topicName)
        ));
    } else {
      // Create new record
      await db.insert(topicMastery).values({
        userId,
        topicName,
        questionsAnswered: 1,
        correctAnswers: isCorrect ? 1 : 0,
        averageScore: score.toFixed(2),
        masteryLevel: isCorrect ? '100.00' : '0.00',
        lastAttempt: new Date(),
      });
    }

    return { success: true };
  } catch (error) {
    console.error('Error updating topic mastery:', error);
    return { success: false, error: 'Failed to update topic mastery' };
  }
}

export async function calculateCurrentStreakFromDb(userId: string): Promise<number> {
  try {
    const db = await getDb();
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

export async function getTopicsStudiedCountFromDb(userId: string): Promise<number> {
  try {
    const db = await getDb();
    const topicData = await db.execute(
      sql`
        SELECT DISTINCT topic 
        FROM frontend_quiz_attempts 
        WHERE user_id = ${userId} 
        AND topic IS NOT NULL
      `
    );

    return topicData.rows.length;
  } catch (error) {
    console.error("Error getting topics studied count:", error);
    return 0;
  }
}
