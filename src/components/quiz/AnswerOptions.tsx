'use client';

import { Card } from "@/components/ui/card";
import { CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnswerOptionsProps {
  choices: string[];
  selectedAnswer: number | null;
  correctAnswer?: number;
  showFeedback: boolean;
  onAnswerSelect: (answerIndex: number) => void;
  disabled?: boolean;
}

export function AnswerOptions({ 
  choices, 
  selectedAnswer, 
  correctAnswer, 
  showFeedback, 
  onAnswerSelect,
  disabled = false 
}: AnswerOptionsProps) {
  const getOptionStyle = (index: number) => {
    if (!showFeedback) {
      return selectedAnswer === index 
        ? "border-primary bg-primary/10" 
        : "border-border hover:border-primary/50";
    }

    // Show feedback
    if (index === correctAnswer) {
      return "border-green-500 bg-green-50 text-green-700";
    }
    
    if (selectedAnswer === index && index !== correctAnswer) {
      return "border-red-500 bg-red-50 text-red-700";
    }
    
    return "border-border bg-muted/30";
  };

  const getOptionIcon = (index: number) => {
    if (!showFeedback) return null;
    
    if (index === correctAnswer) {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    }
    
    if (selectedAnswer === index && index !== correctAnswer) {
      return <XCircle className="h-5 w-5 text-red-600" />;
    }
    
    return null;
  };

  return (
    <div className="space-y-3">
      {choices.map((choice, index) => (
        <Card
          key={index}
          className={cn(
            "transition-all duration-200 cursor-pointer py-3",
            getOptionStyle(index),
            disabled && "cursor-not-allowed opacity-60"
          )}
          onClick={() => !disabled && onAnswerSelect(index)}
        >
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium",
                selectedAnswer === index 
                  ? "border-primary bg-primary text-primary-foreground" 
                  : "border-muted-foreground/30"
              )}>
                {String.fromCharCode(65 + index)}
              </div>
              <span className="text-sm font-medium">{choice}</span>
            </div>
            {getOptionIcon(index)}
          </div>
        </Card>
      ))}
    </div>
  );
}