"use server";

export interface Question {
  id: string;
  question: string;
  choices: string[];
  correct_answer: string;
  explanation: string;
  topic: string;
  difficulty: string;
  keywords?: string[];
  formulas?: string[];
}

export interface QuizSubmissionResponse {
  isCorrect: boolean;
  explanation: string;
  aiExplanation: string;
  correctAnswer: string;
  similarQuestions?: Question[];
}

export interface QuizState {
  currentQuestion: Question | null;
  questionNumber: number;
  totalQuestions: number;
  correctAnswers: number;
  selectedAnswer: string | null;
  isComplete: boolean;
}

// Server action for fetching a random question
export async function fetchRandomQuestion(): Promise<Question | null> {
  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      }/api/questions/random`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const question = await response.json();
    return question;
  } catch (error) {
    console.error("Error fetching random question:", error);
    return null;
  }
}

// Server action for starting a quiz session
export async function startQuizSession(): Promise<string | null> {
  const { createQuizSession } = await import("./analytics");
  const result = await createQuizSession();

  if (result.success && result.sessionId) {
    return result.sessionId;
  } else {
    throw new Error(result.error || "Failed to create session");
  }
}

// Server action for submitting an answer
export async function submitQuizAnswer(
  questionId: string,
  selectedAnswer: string,
  sessionId?: string,
  timeSpent?: number,
  topic?: string,
  difficulty?: string
): Promise<QuizSubmissionResponse> {
  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      }/api/questions/${questionId}/answer`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          selected_answer: selectedAnswer,
          time_taken: timeSpent,
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (sessionId) {
      const { logQuizAttempt } = await import("./analytics");
      await logQuizAttempt(
        sessionId,
        questionId,
        selectedAnswer,
        result.correct_answer || "",
        result.is_correct || false,
        timeSpent || 30,
        topic,
        difficulty
      );
    } else {
      console.log("⚠️ No session ID available for analytics logging");
    }

    return {
      isCorrect: result.is_correct || false,
      explanation: result.explanation || "",
      aiExplanation: result.ai_explanation || "",
      correctAnswer: result.correct_answer || "",
      similarQuestions: result.similar_questions || [],
    };
  } catch (error) {
    console.error("Error submitting quiz answer:", error);
    return {
      isCorrect: false,
      explanation: "Failed to submit answer. Please try again.",
      aiExplanation: "",
      correctAnswer: "",
    };
  }
}

// Server action for getting similar questions
export async function getSimilarQuestions(
  questionId: string
): Promise<Question[]> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/questions/similar`,
      {
        method: "POST",  
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question_id: questionId, 
        }),
        cache: "no-store", 
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const question = await response.json();
    return question ? [question] : [];
  } catch (error) {
    console.error("Error fetching similar questions:", error);
    return [];
  }
}

// Server action for getting question explanation
export async function getQuestionExplanation(
  questionId: string,
  userAnswer: string
): Promise<string> {
  try {
    const response = await fetch(
      `${
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      }/api/questions/${questionId}/explanation`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          context: userAnswer,
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result.explanation || "No explanation available.";
  } catch (error) {
    console.error("Error getting question explanation:", error);
    return "Failed to get explanation. Please try again.";
  }
}

// Server action for completing a quiz session
export async function completeQuizSession(
  sessionId: string,
  totalQuestions: number,
  correctAnswers: number
): Promise<{ success: boolean; error?: string }> {
  try {
    // Complete session in frontend database only
    const { completeQuizSession: syncSession } = await import("./analytics");
    const result = await syncSession(sessionId, {
      questionsAnswered: totalQuestions,
      correctAnswers: correctAnswers,
      totalTimeSpent: totalQuestions * 30,
    });

    return result;
  } catch (error) {
    console.error("Error completing quiz session:", error);
    return { success: false, error: "Failed to complete quiz session" };
  }
}
