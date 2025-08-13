"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Clock, BookOpen } from "lucide-react";

interface QuestionCardProps {
  question: {
    id: string;
    topic: string;
    difficulty: string;
    question: string;
    subtopic?: string;
    formula_used?: string;
  };
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
}: QuestionCardProps) {
  const getDifficultyConfig = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return {
          variant: "default" as const,
          color:
            "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400",
          icon: "🟢",
        };
      case "Medium":
        return {
          variant: "secondary" as const,
          color:
            "bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400",
          icon: "🟡",
        };
      case "Hard":
        return {
          variant: "destructive" as const,
          color:
            "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400",
          icon: "🔴",
        };
      default:
        return {
          variant: "secondary" as const,
          color:
            "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-900/30 dark:text-gray-400",
          icon: "⚪",
        };
    }
  };

  const difficultyConfig = getDifficultyConfig(question.difficulty);

  return (
    <Card className="w-full border-0 shadow-lg bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 hover:shadow-xl transition-all duration-300">
      <CardHeader className="pb-1">
        <div className="flex items-start justify-between gap-3 mb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="secondary"
              className="text-xs px-3 py-1 bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 transition-colors duration-200"
            >
              <BookOpen className="w-3 h-3 mr-1" />
              {question.topic}
            </Badge>
            {question.subtopic && (
              <Badge
                variant="outline"
                className="text-xs px-2 py-1 border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-300 dark:hover:bg-blue-900/20 transition-colors duration-200"
              >
                {question.subtopic}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Badge
              className={`text-xs px-2 py-1 font-medium border-0 transition-colors duration-200 ${difficultyConfig.color}`}
            >
              <span className="mr-1">{difficultyConfig.icon}</span>
              {question.difficulty}
            </Badge>
            <div className="flex items-center text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
              <Clock className="w-3 h-3 mr-1" />
              <span className="font-medium">
                {questionNumber} of {totalQuestions}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="relative">
          <CardTitle className="text-lg font-medium leading-relaxed mb-4 text-slate-800 dark:text-slate-200">
            <span className="relative">{question.question}</span>
          </CardTitle>
        </div>

        {question.formula_used &&
          question.formula_used !== "N/A" &&
          question.formula_used !== "None" && (
            <div className="mt-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg"></div>
              <div className="relative p-4 bg-slate-50/80 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Formula Reference:
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3 rounded border border-slate-200 dark:border-slate-600">
                  <code className="text-sm font-mono text-slate-800 dark:text-slate-200 break-all">
                    {question.formula_used}
                  </code>
                </div>
              </div>
            </div>
          )}
      </CardContent>
    </Card>
  );
}
