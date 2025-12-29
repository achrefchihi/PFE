import { Survey, SurveyResponse } from '@/types/survey';

const SURVEYS_KEY = 'quality_surveys';
const RESPONSES_KEY = 'survey_responses';
const ADMIN_KEY = 'admin_authenticated';

// Default surveys for demo
const defaultSurveys: Survey[] = [
  {
    id: '1',
    title: 'Évaluation de la Visite',
    description: 'Nous aimerions connaître votre avis sur votre visite à l\'Académie Militaire. Votre feedback nous aide à améliorer nos services.',
    questions: [
      {
        id: 'q1',
        type: 'rating',
        text: 'Comment évaluez-vous l\'accueil reçu ?',
        required: true,
      },
      {
        id: 'q2',
        type: 'rating',
        text: 'Comment évaluez-vous les installations visitées ?',
        required: true,
      },
      {
        id: 'q3',
        type: 'multiple_choice',
        text: 'Quel aspect de la visite avez-vous le plus apprécié ?',
        required: true,
        options: [
          { id: 'o1', label: 'L\'accueil et l\'hospitalité' },
          { id: 'o2', label: 'Les infrastructures' },
          { id: 'o3', label: 'Les présentations' },
          { id: 'o4', label: 'La propreté et l\'organisation' },
        ],
      },
      {
        id: 'q4',
        type: 'comment',
        text: 'Avez-vous des suggestions pour améliorer nos services ?',
        required: false,
      },
    ],
    startDate: '2024-01-01',
    endDate: '2025-12-31',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Satisfaction Globale',
    description: 'Une enquête rapide pour évaluer votre satisfaction générale.',
    questions: [
      {
        id: 'q1',
        type: 'rating',
        text: 'Note globale de votre expérience',
        required: true,
      },
      {
        id: 'q2',
        type: 'text',
        text: 'Que retenez-vous de cette visite ?',
        required: false,
      },
    ],
    startDate: '2024-01-01',
    endDate: '2025-12-31',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

// Initialize with default data if empty
export const initializeStorage = () => {
  const existing = localStorage.getItem(SURVEYS_KEY);
  if (!existing) {
    localStorage.setItem(SURVEYS_KEY, JSON.stringify(defaultSurveys));
  }
  const responses = localStorage.getItem(RESPONSES_KEY);
  if (!responses) {
    localStorage.setItem(RESPONSES_KEY, JSON.stringify([]));
  }
};

// Surveys
export const getSurveys = (): Survey[] => {
  initializeStorage();
  const data = localStorage.getItem(SURVEYS_KEY);
  return data ? JSON.parse(data) : [];
};

export const getActiveSurveys = (): Survey[] => {
  const surveys = getSurveys();
  const now = new Date();
  return surveys.filter(
    (s) =>
      s.isActive &&
      new Date(s.startDate) <= now &&
      new Date(s.endDate) >= now
  );
};

export const getSurveyById = (id: string): Survey | undefined => {
  const surveys = getSurveys();
  return surveys.find((s) => s.id === id);
};

export const saveSurvey = (survey: Survey) => {
  const surveys = getSurveys();
  const index = surveys.findIndex((s) => s.id === survey.id);
  if (index >= 0) {
    surveys[index] = survey;
  } else {
    surveys.push(survey);
  }
  localStorage.setItem(SURVEYS_KEY, JSON.stringify(surveys));
};

export const deleteSurvey = (id: string) => {
  const surveys = getSurveys().filter((s) => s.id !== id);
  localStorage.setItem(SURVEYS_KEY, JSON.stringify(surveys));
};

// Responses
export const getResponses = (): SurveyResponse[] => {
  const data = localStorage.getItem(RESPONSES_KEY);
  return data ? JSON.parse(data) : [];
};

export const getResponsesBySurvey = (surveyId: string): SurveyResponse[] => {
  return getResponses().filter((r) => r.surveyId === surveyId);
};

export const saveResponse = (response: SurveyResponse) => {
  const responses = getResponses();
  responses.push(response);
  localStorage.setItem(RESPONSES_KEY, JSON.stringify(responses));
};

// Admin auth
export const isAdminAuthenticated = (): boolean => {
  return localStorage.getItem(ADMIN_KEY) === 'true';
};

export const setAdminAuthenticated = (value: boolean) => {
  localStorage.setItem(ADMIN_KEY, value ? 'true' : 'false');
};

export const adminLogout = () => {
  localStorage.removeItem(ADMIN_KEY);
};
