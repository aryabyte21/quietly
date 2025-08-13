'use client';

import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";

interface ProgressBarProps {
  currentQuestion: number;
  totalQuestions: number;
  correctAnswers: number;
  className?: string;
}

export function ProgressBar({ 
  currentQuestion, 
  totalQuestions, 
  correctAnswers,
  className 
}: ProgressBarProps) {
  const progressPercentage = (currentQuestion / totalQuestions) * 100;
  const accuracyPercentage = currentQuestion > 0 ? (correctAnswers / currentQuestion) * 100 : 0;

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">
                {currentQuestion} / {totalQuestions}
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2 border-t">
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                {correctAnswers}
              </div>
              <div className="text-xs text-muted-foreground">Correct</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-primary">
                {accuracyPercentage.toFixed(0)}%
              </div>
              <div className="text-xs text-muted-foreground">Accuracy</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}