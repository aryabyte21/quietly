'use client';

import { useState, useCallback } from 'react';
import type { CelebrationLevel } from '@/components/quiz/CelebrationEffects';
import { getCelebrationLevel } from '@/components/quiz/CelebrationEffects';

interface CelebrationState {
  streakCount: number;
  totalCorrect: number;
  totalAttempts: number;
  lastAnswerCorrect: boolean;
  perfectStreak: boolean;
}

interface UseCelebrationReturn {
  celebrationState: CelebrationState;
  updateCelebration: (isCorrect: boolean, isFirstTry?: boolean) => CelebrationLevel;
  resetCelebration: () => void;
  getAccuracy: () => number;
  getStreakLevel: () => 'none' | 'warming' | 'hot' | 'fire' | 'legendary';
}

export function useCelebration(): UseCelebrationReturn {
  const [celebrationState, setCelebrationState] = useState<CelebrationState>({
    streakCount: 0,
    totalCorrect: 0,
    totalAttempts: 0,
    lastAnswerCorrect: false,
    perfectStreak: true
  });

  const updateCelebration = useCallback((isCorrect: boolean, isFirstTry: boolean = true): CelebrationLevel => {
    let celebrationLevel: CelebrationLevel = 'none';
    
    setCelebrationState(prevState => {
      const newState: CelebrationState = {
        ...prevState,
        totalAttempts: prevState.totalAttempts + 1,
        lastAnswerCorrect: isCorrect
      };

      if (isCorrect) {
        newState.totalCorrect = prevState.totalCorrect + 1;
        newState.streakCount = prevState.streakCount + 1;
        newState.perfectStreak = prevState.perfectStreak && isFirstTry;
      } else {
        newState.streakCount = 0;
        newState.perfectStreak = false;
      }

      const accuracy = newState.totalAttempts > 0 ? newState.totalCorrect / newState.totalAttempts : 0;
      celebrationLevel = getCelebrationLevel(isCorrect, newState.streakCount, accuracy, isFirstTry);

      return newState;
    });

    return celebrationLevel;
  }, []);

  const resetCelebration = useCallback(() => {
    setCelebrationState({
      streakCount: 0,
      totalCorrect: 0,
      totalAttempts: 0,
      lastAnswerCorrect: false,
      perfectStreak: true
    });
  }, []);

  const getAccuracy = useCallback(() => {
    return celebrationState.totalAttempts > 0 
      ? celebrationState.totalCorrect / celebrationState.totalAttempts 
      : 0;
  }, [celebrationState.totalCorrect, celebrationState.totalAttempts]);

  const getStreakLevel = useCallback((): 'none' | 'warming' | 'hot' | 'fire' | 'legendary' => {
    const streak = celebrationState.streakCount;
    if (streak >= 10) return 'legendary';
    if (streak >= 7) return 'fire';
    if (streak >= 4) return 'hot';
    if (streak >= 2) return 'warming';
    return 'none';
  }, [celebrationState.streakCount]);

  return {
    celebrationState,
    updateCelebration,
    resetCelebration,
    getAccuracy,
    getStreakLevel
  };
}

// Helper hook for celebration preferences
export function useCelebrationPreferences() {
  const [preferences, setPreferences] = useState({
    enableSounds: true,
    enableConfetti: true,
    celebrationIntensity: 'normal' as 'minimal' | 'normal' | 'maximum'
  });

  const updatePreferences = useCallback((newPrefs: Partial<typeof preferences>) => {
    setPreferences(prev => ({ ...prev, ...newPrefs }));
  }, []);

  return {
    preferences,
    updatePreferences
  };
}