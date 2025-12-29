import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getSurveyById, getResponsesBySurvey, isAdminAuthenticated } from '@/lib/api';
import { Survey, SurveyResponse } from '@/types/survey';
import { StarRating } from '@/components/StarRating';
import { 
  ArrowLeft, 
  Users, 
  TrendingUp, 
  Calendar,
  MessageSquare,
  BarChart3,
  Download
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['hsl(222, 47%, 18%)', 'hsl(222, 47%, 28%)', 'hsl(45, 93%, 47%)', 'hsl(45, 93%, 58%)', 'hsl(220, 14%, 90%)'];

const SurveyStats = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate('/admin/login');
      return;
    }

    const loadData = async () => {
      if (id) {
        const [foundSurvey, surveyResponses] = await Promise.all([
          getSurveyById(id),
          getResponsesBySurvey(id)
        ]);
        if (foundSurvey) {
          setSurvey(foundSurvey);
          setResponses(surveyResponses);
        }
      }
    };
    loadData();
  }, [id, navigate]);

  if (!survey) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Chargement...</p>
      </div>
    );
  }

  const getRatingStats = (questionId: string) => {
    const ratings = responses
      .map(r => r.answers[questionId])
      .filter(a => typeof a === 'number' && a >= 1 && a <= 5) as number[];
    
    if (ratings.length === 0) return { average: 0, distribution: [] };
    
    const average = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    const distribution = [1, 2, 3, 4, 5].map(star => ({
      star,
      count: ratings.filter(r => r === star).length,
    }));

    return { average, distribution };
  };

  const getMultipleChoiceStats = (questionId: string) => {
    const question = survey.questions.find(q => q.id === questionId);
    if (!question?.options) return [];

    return question.options.map(option => ({
      name: option.label,
      count: responses.filter(r => r.answers[questionId] === option.id).length,
    }));
  };

  const getTextResponses = (questionId: string) => {
    return responses
      .map(r => r.answers[questionId])
      .filter(a => typeof a === 'string' && a.trim()) as string[];
  };

  const averageOverallRating = () => {
    let total = 0;
    let count = 0;
    
    survey.questions
      .filter(q => q.type === 'rating')
      .forEach(q => {
        responses.forEach(r => {
          const rating = r.answers[q.id];
          if (typeof rating === 'number' && rating >= 1 && rating <= 5) {
            total += rating;
            count++;
          }
        });
      });
    
    return count > 0 ? (total / count).toFixed(1) : '0';
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Nom', 'Email', ...survey.questions.map(q => q.text)];
    const rows = responses.map(r => [
      new Date(r.submittedAt).toLocaleString('fr-FR'),
      r.respondentName || 'Anonyme',
      r.respondentEmail || '-',
      ...survey.questions.map(q => {
        const answer = r.answers[q.id];
        if (q.type === 'multiple_choice' && q.options) {
          const option = q.options.find(o => o.id === answer);
          return option?.label || answer;
        }
        return answer || '';
      }),
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${survey.title}_responses.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-navy shadow-lg">
        <div className="container flex h-16 items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/admin/dashboard')}
            className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>
          
          <Button 
            variant="gold" 
            onClick={exportToCSV}
            disabled={responses.length === 0}
          >
            <Download className="w-4 h-4" />
            Exporter CSV
          </Button>
        </div>
      </header>

      <main className="container py-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            {survey.title}
          </h1>
          <p className="text-muted-foreground">{survey.description}</p>
        </div>

        {/* Overview Stats */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Réponses
              </CardTitle>
              <Users className="w-5 h-5 text-navy" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{responses.length}</div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Note moyenne
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{averageOverallRating()}/5</div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Questions
              </CardTitle>
              <BarChart3 className="w-5 h-5 text-navy" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{survey.questions.length}</div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Période
              </CardTitle>
              <Calendar className="w-5 h-5 text-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium text-foreground">
                {new Date(survey.startDate).toLocaleDateString('fr-FR')}
              </div>
              <div className="text-xs text-muted-foreground">
                au {new Date(survey.endDate).toLocaleDateString('fr-FR')}
              </div>
            </CardContent>
          </Card>
        </div>

        {responses.length === 0 ? (
          <Card className="border-dashed border-2 border-border">
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                Aucune réponse pour le moment
              </h3>
              <p className="text-muted-foreground">
                Les statistiques seront disponibles dès que des réponses seront soumises.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {survey.questions.map((question, index) => (
              <Card key={question.id} className="border-border/50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-navy text-primary-foreground text-sm flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                    <div>
                      <CardTitle className="text-lg font-display">{question.text}</CardTitle>
                      <CardDescription>
                        {question.type === 'rating' && 'Notation par étoiles'}
                        {question.type === 'text' && 'Texte court'}
                        {question.type === 'comment' && 'Commentaire'}
                        {question.type === 'multiple_choice' && 'Choix multiple'}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {question.type === 'rating' && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <StarRating value={Math.round(getRatingStats(question.id).average)} readonly size="lg" />
                        <span className="text-2xl font-bold text-foreground">
                          {getRatingStats(question.id).average.toFixed(1)}/5
                        </span>
                      </div>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={getRatingStats(question.id).distribution}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="star" stroke="hsl(var(--muted-foreground))" />
                            <YAxis stroke="hsl(var(--muted-foreground))" />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'hsl(var(--card))',
                                border: '1px solid hsl(var(--border))',
                                borderRadius: '8px',
                              }}
                            />
                            <Bar dataKey="count" fill="hsl(var(--gold))" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {question.type === 'multiple_choice' && (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getMultipleChoiceStats(question.id)}
                            dataKey="count"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                          >
                            {getMultipleChoiceStats(question.id).map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {(question.type === 'text' || question.type === 'comment') && (
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {getTextResponses(question.id).length > 0 ? (
                        getTextResponses(question.id).map((text, i) => (
                          <div key={i} className="p-3 rounded-lg bg-muted/50 border border-border/50">
                            <div className="flex items-start gap-2">
                              <MessageSquare className="w-4 h-4 text-muted-foreground mt-0.5" />
                              <p className="text-sm text-foreground">{text}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground text-sm">Aucune réponse textuelle</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default SurveyStats;
