"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { QuestionCard } from "@/components/quiz/QuestionCard";
import { AnswerOptions } from "@/components/quiz/AnswerOptions";
import { FeedbackDisplay } from "@/components/quiz/FeedbackDisplay";
import { ModernChatInterface } from "@/components/chat/ModernChatInterface";
import {
  CelebrationEffects,
  getCelebrationLevel,
} from "@/components/quiz/CelebrationEffects";
import { useQuizActions } from "@/hooks/useQuizActions";
import {
  AlertCircle,
  RotateCcw,
  Play,
  MessageSquare,
  Trophy,
  Brain,
  Target,
  Clock,
  Zap,
  Star,
  TrendingUp,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

interface EnhancedQuizComponentProps {
  showChat?: boolean;
  totalQuestions?: number;
  title?: string;
  description?: string;
}

export function EnhancedQuizComponent({
  showChat = true,
  totalQuestions = 10,
}: EnhancedQuizComponentProps) {
  const [showChatPanel, setShowChatPanel] = useState(showChat);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [triggerCelebration, setTriggerCelebration] = useState(false);
  const [celebrationLevel, setCelebrationLevel] = useState<
    "none" | "basic" | "good" | "excellent" | "perfect" | "streak"
  >("none");
  const hasInitialized = useRef(false);
  const quizStartTime = useRef<number | null>(null);
  const lastCelebrationRef = useRef<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const hasCompletedSession = useRef(false);

  const {
    currentQuestion,
    questionNumber,
    totalQuestions: totalQuizQuestions,
    correctAnswers,
    selectedAnswer,
    showFeedback,
    feedback,
    isLoading,
    error,
    loadNextQuestion,
    selectAnswer,
    submitAnswer,
    requestSimilarQuestion,
    resetQuiz,
    isQuizComplete,
    streakCount,
    accuracy,
  } = useQuizActions(totalQuestions);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    if (questionNumber > 0 && !isQuizComplete) {
      const interval = setInterval(() => {
        if (quizStartTime.current) {
          setTimeElapsed(
            Math.floor((Date.now() - quizStartTime.current) / 1000)
          );
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [questionNumber, isQuizComplete]);

  useEffect(() => {
    if (
      !hasInitialized.current &&
      questionNumber === 0 &&
      !currentQuestion &&
      !isLoading
    ) {
      hasInitialized.current = true;
      quizStartTime.current = Date.now();
      loadNextQuestion();
    }
  }, [questionNumber, currentQuestion, isLoading, loadNextQuestion]);

  useEffect(() => {
    if (isTransitioning) {
      return;
    }

    if (showFeedback && feedback?.isCorrect && currentQuestion) {
      const celebrationKey = `${currentQuestion.id}-${questionNumber}`;

      if (lastCelebrationRef.current === celebrationKey) {
        return;
      }

      if (triggerCelebration) {
        return;
      }

      lastCelebrationRef.current = celebrationKey;

      // Calculate celebration level based on performance
      const level = getCelebrationLevel(
        feedback.isCorrect,
        streakCount,
        accuracy / 100,
        true
      );

      setCelebrationLevel(level);
      setTriggerCelebration(true);
    }
  }, [
    showFeedback,
    feedback?.isCorrect,
    currentQuestion?.id,
    streakCount,
    accuracy,
    questionNumber,
    triggerCelebration,
    isTransitioning,
  ]);

  const handleNextQuestion = () => {
    if (isQuizComplete) return;

    setIsTransitioning(true);

    setTriggerCelebration(false);
    setCelebrationLevel("none");
    lastCelebrationRef.current = null;
    setTimeout(() => {
      loadNextQuestion();
      setTimeout(() => {
        setIsTransitioning(false);
      }, 100);
    }, 50);
  };

  const handleStartNewQuiz = () => {
    setIsTransitioning(true);
    resetQuiz();
    hasInitialized.current = false;
    quizStartTime.current = Date.now();
    setTimeElapsed(0);
    setTriggerCelebration(false);
    setCelebrationLevel("none");
    lastCelebrationRef.current = null;
    setTimeout(() => {
      loadNextQuestion();
      setTimeout(() => {
        setIsTransitioning(false);
      }, 100);
    }, 100);
  };

  const handleCelebrationComplete = () => {
    setTriggerCelebration(false);
    setCelebrationLevel("none");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getPerformanceData = () => {
    const finalAccuracy = (correctAnswers / totalQuestions) * 100;
    let performanceLevel = "Good effort!";
    let performanceColor = "text-blue-600";
    let performanceIcon = Target;
    let performanceGradient = "from-blue-500 to-blue-600";

    if (finalAccuracy >= 90) {
      performanceLevel = "Outstanding! 🏆";
      performanceColor = "text-yellow-600";
      performanceIcon = Trophy;
      performanceGradient = "from-yellow-500 to-yellow-600";
    } else if (finalAccuracy >= 80) {
      performanceLevel = "Excellent! 🌟";
      performanceColor = "text-green-600";
      performanceIcon = Star;
      performanceGradient = "from-green-500 to-green-600";
    } else if (finalAccuracy >= 70) {
      performanceLevel = "Well done! 👍";
      performanceColor = "text-green-500";
      performanceIcon = TrendingUp;
      performanceGradient = "from-green-400 to-green-500";
    }

    return {
      finalAccuracy,
      performanceLevel,
      performanceColor,
      performanceIcon: performanceIcon,
      performanceGradient,
    };
  };

  useEffect(() => {
    // Handle quiz completion when all questions are answered
    if (isQuizComplete && questionNumber > 0 && !hasCompletedSession.current) {
      hasCompletedSession.current = true;
    }
  }, [isQuizComplete, questionNumber, correctAnswers]);

  if (isQuizComplete && questionNumber > 0) {
    const {
      finalAccuracy,
      performanceLevel,
      performanceColor,
      performanceIcon: PerformanceIcon,
      performanceGradient,
    } = getPerformanceData();

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        <CelebrationEffects
          level={celebrationLevel}
          trigger={triggerCelebration}
          streakCount={streakCount}
          onComplete={() => setTriggerCelebration(false)}
        />

        <div className="container mx-auto px-4 py-6 max-w-none">
          <div
            className={cn(
              "transition-all duration-700 ease-out",
              isVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-8"
            )}
          >
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3">
                <Card className="relative overflow-hidden border-0 shadow-2xl bg-gradient-to-br from-white via-white to-gray-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900">
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${performanceGradient} opacity-5`}
                  />
                  <CardHeader className="relative pb-4 pt-4">
                    <div className="flex flex-col items-center animate-fade-in-up">
                      <div className="relative mb-3">
                        <div
                          className={`absolute inset-0 bg-gradient-to-r ${performanceGradient} rounded-full blur-lg opacity-30`}
                        />
                        <PerformanceIcon className="relative h-12 w-12 text-yellow-500 filter drop-shadow-lg animate-bounce" />
                      </div>
                      <CardTitle className="text-2xl font-bold mb-2 bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                        Quiz Complete!
                      </CardTitle>
                      <p
                        className={cn(
                          "text-lg font-semibold animation-delay-500 animate-fade-in-up",
                          performanceColor
                        )}
                      >
                        {performanceLevel}
                      </p>
                    </div>
                  </CardHeader>

                  <CardContent className="relative space-y-4 pb-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animation-delay-400 animate-fade-in-up">
                      <div className="text-center p-2 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 hover:scale-105 transition-transform duration-200">
                        <div className="text-xl font-bold text-green-600 mb-1">
                          {correctAnswers}
                        </div>
                        <div className="text-xs font-medium text-green-700 dark:text-green-300">
                          Correct
                        </div>
                      </div>
                      <div className="text-center p-2 rounded-xl bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border border-red-200 dark:border-red-800 hover:scale-105 transition-transform duration-200">
                        <div className="text-xl font-bold text-red-600 mb-1">
                          {totalQuestions - correctAnswers}
                        </div>
                        <div className="text-xs font-medium text-red-700 dark:text-red-300">
                          Incorrect
                        </div>
                      </div>
                      <div className="text-center p-2 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800 hover:scale-105 transition-transform duration-200">
                        <div className="text-xl font-bold text-blue-600 mb-1">
                          {finalAccuracy.toFixed(0)}%
                        </div>
                        <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                          Accuracy
                        </div>
                      </div>
                      <div className="text-center p-2 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border border-orange-200 dark:border-orange-800 hover:scale-105 transition-transform duration-200">
                        <div className="text-xl font-bold text-orange-600 mb-1">
                          {streakCount}
                        </div>
                        <div className="text-xs font-medium text-orange-700 dark:text-orange-300">
                          Best Streak
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 animation-delay-600 animate-fade-in-up">
                      <div className="flex items-center space-x-2 p-2 rounded-xl bg-gray-50 dark:bg-slate-800 border hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors duration-200">
                        <Clock className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white text-xs">
                            Time Taken
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {formatTime(timeElapsed)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 p-2 rounded-xl bg-gray-50 dark:bg-slate-800 border hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors duration-200">
                        <Zap className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white text-xs">
                            Avg. per Question
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {formatTime(
                              Math.floor(timeElapsed / totalQuestions)
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2 animation-delay-800 animate-fade-in-up">
                      <Button
                        onClick={handleStartNewQuiz}
                        size="sm"
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                      >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Try Again
                      </Button>
                      <Button
                        variant="outline"
                        asChild
                        size="sm"
                        className="shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105"
                      >
                        <Link href="/dashboard">
                          <TrendingUp className="h-4 w-4 mr-2" />
                          View Dashboard
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowChatPanel(!showChatPanel)}
                        className="shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105"
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Discuss Results
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {showChatPanel && (
                <div className="lg:col-span-1 animate-fade-in-up animation-delay-300">
                  <ModernChatInterface
                    className="h-[600px] shadow-2xl border-0"
                    showContextualHelp={false}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <CelebrationEffects
        level={celebrationLevel}
        trigger={triggerCelebration}
        streakCount={streakCount}
        onComplete={handleCelebrationComplete}
      />

      <div className="container mx-auto px-4 py-2 max-w-none">
        <div
          className={cn(
            "transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <div className="text-center mb-4">
            <h1 className="text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 dark:from-white dark:via-blue-100 dark:to-indigo-100 bg-clip-text text-transparent animate-fade-in-up animation-delay-200">
              {showChat ? "Study Mode Quiz" : "Quiz"}
            </h1>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 animate-fade-in-up animation-delay-400">
              {showChat ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowChatPanel(!showChatPanel)}
                  className="flex items-center space-x-2 shadow-md hover:shadow-lg transition-all duration-200 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm hover:scale-105 text-xs"
                >
                  <MessageSquare className="h-3 w-3" />
                  <span>
                    {showChatPanel ? "Hide AI Assistant" : "Show AI Assistant"}
                  </span>
                </Button>
              ) : (
                <></>
              )}
              {questionNumber > 0 && (
                <div className="flex items-center space-x-2 text-xs font-medium">
                  <Badge
                    variant="secondary"
                    className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm text-xs"
                  >
                    <Clock className="h-3 w-3 mr-1" />
                    {formatTime(timeElapsed)}
                  </Badge>
                  {streakCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="bg-gradient-to-r from-orange-500 to-red-500 text-white animate-pulse text-xs"
                    >
                      <Sparkles className="h-3 w-3 mr-1" />
                      {streakCount} streak
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
          {error && error === 'BACKEND_OFFLINE' && (
            <div className="mb-3 animate-fade-in-up">
              <div className="min-h-[400px]">
                {(() => {
                  const BackendOfflineFallback = dynamic(() => import('@/components/ui/backend-offline-fallback'), {
                    ssr: false
                  });
                  return (
                    <BackendOfflineFallback 
                      title="Quiz Temporarily Unavailable"
                      description="The quiz backend is currently offline due to AWS free tier limits."
                    />
                  );
                })()}
              </div>
            </div>
          )}
          {error && error !== 'BACKEND_OFFLINE' && (
            <div className="mb-3 animate-fade-in-up">
              <Alert
                variant="destructive"
                className="shadow-lg border-red-200 bg-red-50 dark:bg-red-900/20"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}
          <div className="grid gap-3 grid-cols-12">
            <div className="col-span-12 lg:col-span-2 animate-fade-in-up animation-delay-500">
              <Card className="shadow-xl border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center">
                    <Target className="h-3 w-3 mr-1 text-blue-600" />
                    Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span>
                        Q {questionNumber}/{totalQuizQuestions}
                      </span>
                      <span>
                        {Math.round(
                          (questionNumber / totalQuizQuestions) * 100
                        )}
                        %
                      </span>
                    </div>
                    <Progress
                      value={(questionNumber / totalQuizQuestions) * 100}
                      className="h-1.5"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span>Accuracy</span>
                      <span>{accuracy.toFixed(0)}%</span>
                    </div>
                    <Progress value={accuracy} className="h-1.5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between p-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors duration-200">
                      <div className="flex items-center">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></div>
                        <span className="text-xs font-medium">Correct</span>
                      </div>
                      <span className="font-bold text-green-600 text-xs">
                        {correctAnswers}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors duration-200">
                      <div className="flex items-center">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1.5"></div>
                        <span className="text-xs font-medium">Incorrect</span>
                      </div>
                      <span className="font-bold text-red-600 text-xs">
                        {questionNumber - correctAnswers}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div
              className={cn(
                "space-y-3",
                showChatPanel
                  ? "col-span-12 lg:col-span-7"
                  : "col-span-12 lg:col-span-10"
              )}
            >
              {!currentQuestion && !isLoading ? (
                <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 animate-fade-in-up animation-delay-600">
                  <CardHeader className="text-center pb-3">
                    <Brain className="h-10 w-10 mx-auto mb-2 text-blue-600 animate-bounce" />
                    <CardTitle className="text-lg">Ready to Begin?</CardTitle>
                    <p className="text-muted-foreground text-xs">
                      Challenge yourself with 10 carefully selected questions
                    </p>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => loadNextQuestion()}
                      className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                      size="sm"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Start Quiz
                    </Button>
                  </CardContent>
                </Card>
              ) : isLoading ? (
                <Card className="shadow-xl border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm animate-fade-in-up">
                  <CardContent className="p-6 text-center">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-4 border-blue-600 border-t-transparent mb-2"></div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Preparing your question...
                    </p>
                  </CardContent>
                </Card>
              ) : currentQuestion ? (
                <div className="space-y-3 animate-fade-in-up animation-delay-300">
                  <QuestionCard
                    question={currentQuestion}
                    questionNumber={questionNumber}
                    totalQuestions={totalQuizQuestions}
                  />

                  <AnswerOptions
                    choices={currentQuestion.choices}
                    selectedAnswer={
                      selectedAnswer !== null ? parseInt(selectedAnswer) : null
                    }
                    correctAnswer={
                      feedback ? parseInt(feedback.correctAnswer) : undefined
                    }
                    showFeedback={showFeedback}
                    onAnswerSelect={(answerIndex) =>
                      selectAnswer(answerIndex.toString())
                    }
                    disabled={showFeedback || isLoading}
                  />

                  {!showFeedback && (
                    <div className="flex justify-center animate-fade-in-up animation-delay-500">
                      <Button
                        onClick={submitAnswer}
                        disabled={selectedAnswer === null || isLoading}
                        size="sm"
                        className="min-w-28 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                      >
                        {isLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent mr-2"></div>
                            Processing...
                          </>
                        ) : (
                          <>
                            <ChevronRight className="h-3 w-3 mr-2" />
                            Submit Answer
                          </>
                        )}
                      </Button>
                    </div>
                  )}

                  {showFeedback && feedback && (
                    <div className="animate-fade-in-up animation-delay-300">
                      <FeedbackDisplay
                        isCorrect={feedback.isCorrect}
                        explanation={feedback.explanation}
                        aiExplanation={feedback.aiExplanation}
                        onNextQuestion={handleNextQuestion}
                        onRequestSimilar={requestSimilarQuestion}
                        showNextButton={!isQuizComplete}
                        isLoading={isLoading}
                        streakCount={streakCount}
                        accuracy={accuracy}
                        isFirstTry={true}
                        enableSounds={true}
                        celebrationLevel={celebrationLevel}
                      />
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Chat Sidebar */}
            {showChatPanel && (
              <div className="col-span-12 lg:col-span-3 animate-fade-in-up animation-delay-400">
                <div className="h-[600px] max-h-[600px] overflow-hidden">
                  <ModernChatInterface
                    currentQuestionId={currentQuestion?.id}
                    showContextualHelp={!!currentQuestion}
                    className="h-full shadow-2xl border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
