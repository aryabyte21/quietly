"use client";

import { useState, useCallback, useTransition, useRef } from "react";
import {
  fetchRandomQuestion,
  submitQuizAnswer,
  getSimilarQuestions,
  getQuestionExplanation,
  startQuizSession,
  type Question,
  type QuizSubmissionResponse,
} from "@/app/actions/quiz";
import { completeQuizSession } from "@/app/actions/analytics";

export interface UseQuizActionsReturn {
  currentQuestion: Question | null;
  questionNumber: number;
  totalQuestions: number;
  correctAnswers: number;
  selectedAnswer: string | null;
  showFeedback: boolean;
  feedback: QuizSubmissionResponse | null;
  isLoading: boolean;
  error: string | null;
  accuracy: number;
  streakCount: number;
  isQuizComplete: boolean;
  loadNextQuestion: () => Promise<void>;
  selectAnswer: (answer: string) => void;
  submitAnswer: () => Promise<void>;
  requestSimilarQuestion: () => Promise<void>;
  resetQuiz: () => void;
  getExplanation: (userAnswer: string) => Promise<void>;
}

export function useQuizActions(
  totalQuestionsLimit: number = 10
): UseQuizActionsReturn {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState<QuizSubmissionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [streakCount, setStreakCount] = useState(0);
  const [isPending, startTransition] = useTransition();

  const questionsAsked = useRef(new Set<string>());
  const [quizSessionId, setQuizSessionId] = useState<string | null>(null);
  const questionStartTime = useRef<number | null>(null);
  const totalQuizStartTime = useRef<number | null>(null);

  const accuracy =
    questionNumber > 0 ? (correctAnswers / questionNumber) * 100 : 0;
  const isQuizComplete = questionNumber > totalQuestionsLimit;

  const loadNextQuestion = useCallback(async () => {
    if (isQuizComplete) {
      return;
    }

    startTransition(async () => {
      try {
        setError(null);
        setShowFeedback(false);
        setSelectedAnswer(null);
        let currentSessionId = quizSessionId;
        if (questionNumber === 0 && !currentSessionId) {
          const sessionId = await startQuizSession();
          if (sessionId) {
            setQuizSessionId(sessionId);
            currentSessionId = sessionId;
          } else {
            setError("Failed to start quiz session. Please try again.");
            return;
          }
        }

        let question = await fetchRandomQuestion();
        let attempts = 0;
        while (
          question &&
          questionsAsked.current.has(question.id) &&
          attempts < 5
        ) {
          question = await fetchRandomQuestion();
          attempts++;
        }

        if (question) {
          questionsAsked.current.add(question.id);
          setCurrentQuestion(question);
          setQuestionNumber((prev) => prev + 1);

          // Track timing
          questionStartTime.current = Date.now();
          if (!totalQuizStartTime.current) {
            totalQuizStartTime.current = Date.now();
          }
        } else {
          setError("Failed to load question. Please try again.");
        }
      } catch (err) {
        console.error("Load question error:", err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to load question';
        
        // Check if it's a backend offline error
        if (errorMessage.includes('Backend server is currently offline')) {
          setError('BACKEND_OFFLINE');
        } else {
          setError("Failed to load question. Please try again.");
        }
      }
    });
  }, [isQuizComplete, questionNumber, quizSessionId, correctAnswers]);

  const selectAnswer = useCallback(
    (answer: string) => {
      if (showFeedback) return;
      setSelectedAnswer(answer);
    },
    [showFeedback]
  );

  const submitAnswer = useCallback(async () => {
    if (!currentQuestion || !selectedAnswer || showFeedback) return;

    startTransition(async () => {
      try {
        setError(null);

        const timeSpent = questionStartTime.current
          ? Math.round((Date.now() - questionStartTime.current) / 1000)
          : 30;

        const result = await submitQuizAnswer(
          currentQuestion.id,
          selectedAnswer,
          quizSessionId || undefined,
          timeSpent,
          currentQuestion.topic,
          currentQuestion.difficulty
        );

        setFeedback(result);
        setShowFeedback(true);

        const newCorrectAnswers = correctAnswers + (result.isCorrect ? 1 : 0);
        const currentQuestionNumber = questionNumber;

        if (result.isCorrect) {
          setCorrectAnswers(newCorrectAnswers);
          setStreakCount((prev) => prev + 1);
        } else {
          setStreakCount(0);
        }

        if (currentQuestionNumber >= totalQuestionsLimit && quizSessionId) {

          const totalTimeSpent = totalQuizStartTime.current
            ? Math.round((Date.now() - totalQuizStartTime.current) / 1000)
            : currentQuestionNumber * 30;
          const completionResult = await completeQuizSession(quizSessionId, {
            questionsAnswered: currentQuestionNumber,
            correctAnswers: newCorrectAnswers,
            totalTimeSpent: totalTimeSpent,
          });

          if (completionResult.success) {
            console.log("Quiz session completed successfully");
          } else {
            console.error(
              "Failed to complete quiz session:",
              completionResult.error
            );
          }
        }

        if (result.isCorrect) {
          setFeedback((prev) =>
            prev
              ? {
                  ...prev,
                  streakCount: streakCount + 1,
                  celebrationLevel:
                    streakCount >= 5
                      ? "epic"
                      : streakCount >= 3
                      ? "great"
                      : "good",
                }
              : null
          );
        }
      } catch (error) {
        console.error("Submit answer error:", error);
        setError("Failed to submit answer. Please try again.");
      }
    });
  }, [
    currentQuestion,
    selectedAnswer,
    showFeedback,
    correctAnswers,
    questionNumber,
    totalQuestionsLimit,
    quizSessionId,
    streakCount,
  ]);

  const requestSimilarQuestion = useCallback(async () => {
    if (!currentQuestion) return;

    startTransition(async () => {
      try {
        setError(null);
        const similarQuestions = await getSimilarQuestions(currentQuestion.id);

        if (similarQuestions.length > 0) {
          const randomSimilar =
            similarQuestions[
              Math.floor(Math.random() * similarQuestions.length)
            ];
          questionsAsked.current.add(randomSimilar.id);
          setCurrentQuestion(randomSimilar);
          setQuestionNumber((prev) => prev + 1);
          setSelectedAnswer(null);
          setShowFeedback(false);
          setFeedback(null);
        } else {
          await loadNextQuestion();
        }
      } catch (err) {
        setError(
          "Failed to load similar question. Loading random question instead."
        );
        await loadNextQuestion();
      }
    });
  }, [currentQuestion, loadNextQuestion]);

  const getExplanation = useCallback(
    async (userAnswer: string) => {
      if (!currentQuestion) return;

      startTransition(async () => {
        try {
          const explanation = await getQuestionExplanation(
            currentQuestion.id,
            userAnswer
          );

          if (feedback) {
            setFeedback((prev) =>
              prev
                ? {
                    ...prev,
                    explanation,
                  }
                : null
            );
          }
        } catch (err) {
          console.error("Get explanation error:", err);
        }
      });
    },
    [currentQuestion, feedback]
  );

  const resetQuiz = useCallback(() => {
    // Complete current session if it exists and has questions
    if (quizSessionId && questionNumber > 0) {
      const totalTimeSpent = totalQuizStartTime.current
        ? Math.round((Date.now() - totalQuizStartTime.current) / 1000)
        : questionNumber * 30;

      // Complete the session before resetting
      (async () => {
        try {
          await completeQuizSession(quizSessionId, {
            questionsAnswered: questionNumber,
            correctAnswers: correctAnswers,
            totalTimeSpent: totalTimeSpent,
          });
          console.log("Session completed during reset");
        } catch (error) {
          console.error("Failed to complete session during reset:", error);
        }
      })();
    }

    // Reset all state
    setCurrentQuestion(null);
    setQuestionNumber(0);
    setCorrectAnswers(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setFeedback(null);
    setError(null);
    setStreakCount(0);
    setQuizSessionId(null);
    questionsAsked.current.clear();
    questionStartTime.current = null;
    totalQuizStartTime.current = null;
  }, [quizSessionId, questionNumber, correctAnswers]);

  return {
    currentQuestion,
    questionNumber,
    totalQuestions: totalQuestionsLimit,
    correctAnswers,
    selectedAnswer,
    showFeedback,
    feedback,
    isLoading: isPending,
    error,
    accuracy,
    streakCount,
    isQuizComplete,
    loadNextQuestion,
    selectAnswer,
    submitAnswer,
    requestSimilarQuestion,
    resetQuiz,
    getExplanation,
  };
}
