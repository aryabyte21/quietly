'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Lightbulb, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CelebrationEffects, getCelebrationLevel, SoundEffects } from './CelebrationEffects';
import type { CelebrationLevel } from './CelebrationEffects';
import { useEffect, useState } from 'react';

interface FeedbackDisplayProps {
  isCorrect: boolean;
  explanation?: string;
  aiExplanation?: string;
  onNextQuestion: () => void;
  onRequestSimilar?: () => void;
  showNextButton?: boolean;
  isLoading?: boolean;
  // Celebration props
  streakCount?: number;
  accuracy?: number;
  isFirstTry?: boolean;
  enableSounds?: boolean;
  celebrationLevel?: CelebrationLevel;
}

export function FeedbackDisplay({
  isCorrect,
  explanation,
  aiExplanation,
  onNextQuestion,
  onRequestSimilar,
  showNextButton = true,
  isLoading = false,
  streakCount = 0,
  accuracy = 0,
  isFirstTry = true,
  enableSounds = true,
  celebrationLevel
}: FeedbackDisplayProps) {
  const [triggerCelebration, setTriggerCelebration] = useState(false);
  const [currentCelebrationLevel, setCurrentCelebrationLevel] = useState<CelebrationLevel>('none');

  useEffect(() => {
    if (isCorrect) {
      // Determine celebration level
      const level = celebrationLevel || getCelebrationLevel(isCorrect, streakCount, accuracy, isFirstTry);
      setCurrentCelebrationLevel(level);
      
      setTimeout(() => {
        setTriggerCelebration(true);
        
        if (enableSounds) {
          SoundEffects.playSuccess(level);
        }
      }, 100);
    }
  }, [isCorrect, streakCount, accuracy, isFirstTry, enableSounds, celebrationLevel]);

  const handleCelebrationComplete = () => {
    setTriggerCelebration(false);
  };

  const getStreakBadge = () => {
    if (streakCount <= 1) return null;
    
    return (
      <Badge 
        variant="secondary" 
        className="ml-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white animate-pulse"
      >
        🔥 {streakCount} streak!
      </Badge>
    );
  };
  return (
    <>
      <CelebrationEffects
        level={currentCelebrationLevel}
        trigger={triggerCelebration}
        onComplete={handleCelebrationComplete}
        streakCount={streakCount}
      />
      
      <Card className={`border-l-4 ${isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            {isCorrect ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600" />
            )}
            <CardTitle className={`text-lg ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
              {isCorrect ? 'Correct!' : 'Incorrect'}
            </CardTitle>
            <Badge variant={isCorrect ? 'default' : 'destructive'} className="ml-auto">
              {isCorrect ? '+1 Point' : '0 Points'}
            </Badge>
            {getStreakBadge()}
          </div>
        </CardHeader>
      
      <CardContent className="space-y-4">
        {explanation && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-medium">Explanation</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed pl-6">
              {explanation}
            </p>
          </div>
        )}

        {!isCorrect && aiExplanation && (
          <div className="space-y-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm font-medium text-blue-700">AI Enhanced Explanation</span>
            </div>
            <p className="text-sm text-blue-600 leading-relaxed pl-4">
              {aiExplanation}
            </p>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          {showNextButton && (
            <Button 
              onClick={onNextQuestion}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                "Loading..."
              ) : (
                <>
                  Next Question
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          )}
          
          {!isCorrect && onRequestSimilar && (
            <Button 
              variant="outline" 
              onClick={onRequestSimilar}
              disabled={isLoading}
              className="flex-1"
            >
              Try Similar Question
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
    </>
  );
}