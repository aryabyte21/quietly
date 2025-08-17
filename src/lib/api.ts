// API client for quiz functionality

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' ? 'http://localhost:8000' : 'http://backend:8000');

export interface Question {
  id: string;
  topic: string;
  difficulty: string;
  question: string;
  choices: string[];
  subtopic?: string;
  formula_used?: string;
  keywords?: string[];
  los_reference?: string;
}

export interface AnswerSubmission {
  selected_answer: string;
  session_id?: string;
  time_taken?: number;
}

export interface AnswerResponse {
  is_correct: boolean;
  correct_answer: string;
  explanation?: string;
  ai_explanation?: string;
}

export interface SimilarQuestionRequest {
  question_id: string;
  difficulty_preference?: string;
}

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

class QuizAPI {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          if (errorData.detail) {
            errorMessage = errorData.detail;
          }
        } catch {
          // If we can't parse the error response, use the default message
        }
        throw new APIError(response.status, errorMessage);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof APIError) {
        throw error;
      }
      
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new APIError(0, '🚫 Backend server is currently offline due to AWS free tier limits. Please hire me 🥹');
      }
      
      throw new APIError(0, `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getRandomQuestion(filters?: {
    topic?: string;
    difficulty?: string;
    exclude_ids?: string[];
  }): Promise<Question> {
    const params = new URLSearchParams();
    
    if (filters?.topic) params.append('topic', filters.topic);
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.exclude_ids?.length) params.append('exclude_ids', filters.exclude_ids.join(','));

    const queryString = params.toString();
    const endpoint = `/api/questions/random${queryString ? `?${queryString}` : ''}`;
    
    return this.request<Question>(endpoint);
  }

  async submitAnswer(questionId: string, submission: AnswerSubmission): Promise<AnswerResponse> {
    return this.request<AnswerResponse>(`/api/questions/${questionId}/answer`, {
      method: 'POST',
      body: JSON.stringify(submission),
    });
  }

  async getSimilarQuestion(request: SimilarQuestionRequest): Promise<Question> {
    return this.request<Question>('/api/questions/similar', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getExplanation(questionId: string, context?: string): Promise<{ explanation: string }> {
    return this.request<{ explanation: string }>(`/api/questions/${questionId}/explanation`, {
      method: 'POST',
      body: JSON.stringify({ context, request_type: 'detailed' }),
    });
  }

  async getTopics(): Promise<{ topics: string[] }> {
    return this.request<{ topics: string[] }>('/api/topics');
  }

  async getStats(): Promise<Record<string, unknown>> {
    return this.request<Record<string, unknown>>('/api/stats');
  }

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    return this.request<{ status: string }>('/health');
  }
}

export const quizAPI = new QuizAPI();
export { APIError };