"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";

export type CelebrationLevel =
  | "none"
  | "basic"
  | "good"
  | "excellent"
  | "perfect"
  | "streak";

interface CelebrationEffectsProps {
  level: CelebrationLevel;
  trigger: boolean;
  onComplete?: () => void;
  streakCount?: number;
}

export function CelebrationEffects({
  level,
  trigger,
  onComplete,
  streakCount = 0,
}: CelebrationEffectsProps) {
  const [isActive, setIsActive] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (trigger && level !== "none") {
      if (isActive) return;
      setIsActive(true);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      switch (level) {
        case "basic":
          triggerBasicCelebration();
          break;
        case "good":
          triggerGoodCelebration();
          break;
        case "excellent":
          triggerExcellentCelebration();
          break;
        case "perfect":
          triggerPerfectCelebration();
          break;
        case "streak":
          triggerStreakCelebration(streakCount);
          break;
      }

      const duration = getCelebrationDuration(level, streakCount);
      timeoutRef.current = setTimeout(() => {
        setIsActive(false);
        onComplete?.();
      }, duration);
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [trigger, level, streakCount, onComplete, isActive]);

  useEffect(() => {
    if (!trigger) {
      setIsActive(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  }, [trigger]);

  const getCelebrationDuration = (level: string, streak: number): number => {
    switch (level) {
      case "basic":
        return 1500; // 1.5 seconds
      case "good":
        return 2000; // 2 seconds
      case "excellent":
        return 2500; // 2.5 seconds
      case "perfect":
        return 3000; // 3 seconds
      case "streak":
        return Math.min(2000 + streak * 100, 3500); // 2-3.5 seconds
      default:
        return 1000;
    }
  };

  const triggerBasicCelebration = () => {
    confetti({
      particleCount: 50,
      spread: 50,
      origin: { y: 0.7 },
      colors: ["#4CAF50", "#8BC34A", "#66BB6A"],
    });
  };

  const triggerGoodCelebration = () => {
    confetti({
      particleCount: 75,
      spread: 60,
      origin: { y: 0.6 },
      colors: ["#2196F3", "#64B5F6", "#42A5F5"],
    });

    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { x: 0.3, y: 0.8 },
        colors: ["#2196F3", "#64B5F6", "#42A5F5"],
      });
    }, 200);
  };

  const triggerExcellentCelebration = () => {
    const colors = ["#F59E0B", "#FBBF24", "#FCD34D", "#FDE68A"];

    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.7 },
      colors,
    });

    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.3, y: 0.8 },
        colors,
      });
    }, 150);

    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.7, y: 0.8 },
        colors,
      });
    }, 300);
  };

  const triggerPerfectCelebration = () => {
    const colors = ["#FF6B35", "#F7931E", "#FFD700", "#FFED4E"];

    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors,
      gravity: 0.5,
      scalar: 1.2,
    });

    setTimeout(() => {
      confetti({
        particleCount: 75,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors,
      });
      confetti({
        particleCount: 75,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors,
      });
    }, 200);

    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 160,
        origin: { y: 0.3 },
        colors,
        gravity: 0.7,
      });
    }, 500);
  };

  const triggerStreakCelebration = (streak: number) => {
    const colors = ["#FF6B35", "#F7931E", "#FFD700", "#FFED4E"];
    const intensity = Math.min(streak, 10); // Cap intensity at 10
    const burstCount = Math.min(3 + Math.floor(streak / 2), 8); // 3-8 bursts
    const particleCount = Math.min(50 + streak * 10, 200); // 50-200 particles

    for (let i = 0; i < burstCount; i++) {
      setTimeout(() => {
        confetti({
          particleCount: particleCount / burstCount,
          spread: 70 + intensity * 2,
          origin: {
            x: 0.3 + Math.random() * 0.4,
            y: 0.6 + Math.random() * 0.2,
          },
          colors: colors.slice(0, Math.min(intensity + 3, colors.length)),
          gravity: 0.6,
          scalar: 1 + intensity * 0.1,
        });
      }, i * 150);
    }

    if (streak >= 5) {
      setTimeout(() => {
        confetti({
          particleCount: 100,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors,
        });
        confetti({
          particleCount: 100,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors,
        });
      }, 300);
    }

    if (streak >= 10) {
      setTimeout(() => {
        confetti({
          particleCount: 200,
          spread: 160,
          origin: { y: 0.2 },
          colors,
          gravity: 0.4,
          scalar: 1.5,
        });
      }, 600);
    }
  };

  return null;
}

export function getCelebrationLevel(
  isCorrect: boolean,
  streakCount: number,
  accuracy: number,
  isFirstTry: boolean = true
): CelebrationLevel {
  if (!isCorrect) return "none";

  // Perfect score celebration
  if (accuracy >= 1.0 && streakCount >= 3) {
    return "perfect";
  }

  // Streak celebrations
  if (streakCount >= 5) {
    return "streak";
  }

  // Regular celebrations based on performance
  if (accuracy >= 0.9 || (streakCount >= 3 && isFirstTry)) {
    return "excellent";
  }

  if (accuracy >= 0.7 || streakCount >= 2) {
    return "good";
  }

  return "basic";
}

export class SoundEffects {
  private static audioContext: AudioContext | null = null;

  static async playSuccess(level: CelebrationLevel = "basic") {
    if (typeof window === "undefined") return;

    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext)();
      }

      const frequency = this.getFrequencyForLevel(level);
      const duration = this.getDurationForLevel(level);

      await this.playTone(frequency, duration);

      if (level === "excellent" || level === "perfect" || level === "streak") {
        setTimeout(() => this.playTone(frequency * 1.25, duration * 0.7), 100);
      }

      if (level === "perfect" || level === "streak") {
        setTimeout(() => this.playTone(frequency * 1.5, duration * 0.5), 200);
      }
    } catch (error) {
      console.debug("Audio not supported:", error);
    }
  }

  private static getFrequencyForLevel(level: CelebrationLevel): number {
    switch (level) {
      case "basic":
        return 523.25;
      case "good":
        return 659.25;
      case "excellent":
        return 783.99;
      case "perfect":
        return 1046.5;
      case "streak":
        return 880.0;
      default:
        return 523.25;
    }
  }

  private static getDurationForLevel(level: CelebrationLevel): number {
    switch (level) {
      case "basic":
        return 0.2;
      case "good":
        return 0.3;
      case "excellent":
        return 0.4;
      case "perfect":
        return 0.5;
      case "streak":
        return 0.4;
      default:
        return 0.2;
    }
  }

  private static async playTone(frequency: number, duration: number) {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(
      frequency,
      this.audioContext.currentTime
    );
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + duration
    );

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }
}
