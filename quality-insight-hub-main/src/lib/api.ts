import { Survey, SurveyResponse } from '@/types/survey';

// IMPORTANT: Modifiez cette URL avec l'adresse IP de votre PC admin
// Exemple: 'http://192.168.1.100:3001'
const API_URL = 'http://192.168.1.20:3001';

// Mode de fonctionnement: 'api' pour le serveur PostgreSQL, 'local' pour localStorage
const MODE: 'api' | 'local' = 'api';

// Fonction utilitaire pour les requêtes API
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// === SURVEYS ===

export async function getSurveys(): Promise<Survey[]> {
  if (MODE === 'local') {
    const { getSurveys: getLocalSurveys } = await import('./storage');
    return getLocalSurveys();
  }
  
  try {
    const surveys = await fetchApi<any[]>('/api/surveys');
    return surveys.map(transformSurveyFromApi);
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { getSurveys: getLocalSurveys } = await import('./storage');
    return getLocalSurveys();
  }
}

export async function getActiveSurveys(): Promise<Survey[]> {
  if (MODE === 'local') {
    const { getActiveSurveys: getLocalActiveSurveys } = await import('./storage');
    return getLocalActiveSurveys();
  }
  
  try {
    const surveys = await fetchApi<any[]>('/api/surveys/active');
    return surveys.map(transformSurveyFromApi);
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { getActiveSurveys: getLocalActiveSurveys } = await import('./storage');
    return getLocalActiveSurveys();
  }
}

export async function getSurveyById(id: string): Promise<Survey | undefined> {
  if (MODE === 'local') {
    const { getSurveyById: getLocalSurveyById } = await import('./storage');
    return getLocalSurveyById(id);
  }
  
  try {
    const survey = await fetchApi<any>(`/api/surveys/${id}`);
    return transformSurveyFromApi(survey);
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { getSurveyById: getLocalSurveyById } = await import('./storage');
    return getLocalSurveyById(id);
  }
}

export async function saveSurvey(survey: Survey): Promise<void> {
  if (MODE === 'local') {
    const { saveSurvey: saveLocalSurvey } = await import('./storage');
    return saveLocalSurvey(survey);
  }
  
  try {
    await fetchApi('/api/surveys', {
      method: 'POST',
      body: JSON.stringify({
        id: survey.id,
        title: survey.title,
        description: survey.description,
        questions: survey.questions,
        startDate: survey.startDate,
        endDate: survey.endDate,
        isActive: survey.isActive,
      }),
    });
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { saveSurvey: saveLocalSurvey } = await import('./storage');
    return saveLocalSurvey(survey);
  }
}

export async function deleteSurvey(id: string): Promise<void> {
  if (MODE === 'local') {
    const { deleteSurvey: deleteLocalSurvey } = await import('./storage');
    return deleteLocalSurvey(id);
  }
  
  try {
    await fetchApi(`/api/surveys/${id}`, { method: 'DELETE' });
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { deleteSurvey: deleteLocalSurvey } = await import('./storage');
    return deleteLocalSurvey(id);
  }
}

// === RESPONSES ===

export async function getResponses(): Promise<SurveyResponse[]> {
  if (MODE === 'local') {
    const { getResponses: getLocalResponses } = await import('./storage');
    return getLocalResponses();
  }
  
  try {
    return await fetchApi<SurveyResponse[]>('/api/responses');
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { getResponses: getLocalResponses } = await import('./storage');
    return getLocalResponses();
  }
}

export async function getResponsesBySurvey(surveyId: string): Promise<SurveyResponse[]> {
  if (MODE === 'local') {
    const { getResponsesBySurvey: getLocalResponsesBySurvey } = await import('./storage');
    return getLocalResponsesBySurvey(surveyId);
  }
  
  try {
    return await fetchApi<SurveyResponse[]>(`/api/responses/survey/${surveyId}`);
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { getResponsesBySurvey: getLocalResponsesBySurvey } = await import('./storage');
    return getLocalResponsesBySurvey(surveyId);
  }
}

export async function saveResponse(response: SurveyResponse): Promise<void> {
  if (MODE === 'local') {
    const { saveResponse: saveLocalResponse } = await import('./storage');
    return saveLocalResponse(response);
  }
  
  try {
    await fetchApi('/api/responses', {
      method: 'POST',
      body: JSON.stringify(response),
    });
  } catch (error) {
    console.error('Erreur API, fallback localStorage:', error);
    const { saveResponse: saveLocalResponse } = await import('./storage');
    return saveLocalResponse(response);
  }
}

// === ADMIN AUTH ===

export async function adminLogin(username: string, password: string): Promise<boolean> {
  if (MODE === 'local') {
    // Authentification locale simple
    if (username === 'admin' && password === 'admin123') {
      localStorage.setItem('admin_authenticated', 'true');
      return true;
    }
    return false;
  }
  
  try {
    const result = await fetchApi<{ success: boolean }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (result.success) {
      localStorage.setItem('admin_authenticated', 'true');
    }
    return result.success;
  } catch (error) {
    console.error('Erreur connexion admin:', error);
    return false;
  }
}

export function isAdminAuthenticated(): boolean {
  return localStorage.getItem('admin_authenticated') === 'true';
}

export function adminLogout(): void {
  localStorage.removeItem('admin_authenticated');
}

// === HELPERS ===

function transformSurveyFromApi(apiSurvey: any): Survey {
  return {
    id: apiSurvey.id,
    title: apiSurvey.title,
    description: apiSurvey.description,
    questions: Array.isArray(apiSurvey.questions) 
      ? apiSurvey.questions.map((q: any) => ({
          id: q.id,
          type: q.type,
          text: q.text,
          required: q.required,
          options: typeof q.options === 'string' ? JSON.parse(q.options) : (q.options || []),
        }))
      : [],
    startDate: apiSurvey.start_date || apiSurvey.startDate,
    endDate: apiSurvey.end_date || apiSurvey.endDate,
    isActive: apiSurvey.is_active ?? apiSurvey.isActive,
    createdAt: apiSurvey.created_at || apiSurvey.createdAt,
  };
}

// Vérifier la connexion au serveur
export async function checkServerConnection(): Promise<boolean> {
  if (MODE === 'local') return true;
  
  try {
    await fetchApi('/api/health');
    return true;
  } catch {
    return false;
  }
}
