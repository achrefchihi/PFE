export type QuestionType = 'text' | 'rating' | 'multiple_choice' | 'comment';

export interface QuestionOption {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  required: boolean;
  options?: QuestionOption[];
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  respondentName?: string;
  respondentEmail?: string;
  answers: Record<string, string | number>;
  submittedAt: string;
}

export interface SurveyStats {
  totalResponses: number;
  averageRating: number;
  responsesByDay: { date: string; count: number }[];
}
