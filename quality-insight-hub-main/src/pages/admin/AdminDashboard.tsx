import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  getSurveys, 
  getResponses, 
  deleteSurvey, 
  isAdminAuthenticated, 
  adminLogout 
} from '@/lib/api';
import { Survey, SurveyResponse } from '@/types/survey';
import { 
  Shield, 
  Plus, 
  ClipboardList, 
  Users, 
  BarChart3, 
  LogOut, 
  Trash2, 
  Edit, 
  Eye,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, [navigate]);

  const loadData = async () => {
    const [surveysData, responsesData] = await Promise.all([
      getSurveys(),
      getResponses()
    ]);
    setSurveys(surveysData);
    setResponses(responsesData);
  };

  const handleLogout = () => {
    adminLogout();
    toast({
      title: "Déconnexion",
      description: "Vous avez été déconnecté avec succès",
    });
    navigate('/');
  };

  const handleDelete = async (surveyId: string) => {
    await deleteSurvey(surveyId);
    await loadData();
    toast({
      title: "Enquête supprimée",
      description: "L'enquête a été supprimée avec succès",
    });
  };

  const getResponseCount = (surveyId: string) => {
    return responses.filter(r => r.surveyId === surveyId).length;
  };

  const getAverageRating = (surveyId: string) => {
    const surveyResponses = responses.filter(r => r.surveyId === surveyId);
    if (surveyResponses.length === 0) return 0;
    
    let totalRating = 0;
    let ratingCount = 0;
    
    surveyResponses.forEach(response => {
      Object.values(response.answers).forEach(answer => {
        if (typeof answer === 'number' && answer >= 1 && answer <= 5) {
          totalRating += answer;
          ratingCount++;
        }
      });
    });
    
    return ratingCount > 0 ? (totalRating / ratingCount).toFixed(1) : '0';
  };

  const totalResponses = responses.length;
  const activeSurveys = surveys.filter(s => s.isActive).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-navy shadow-lg">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold/20">
              <Shield className="h-5 w-5 text-gold" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg font-semibold text-primary-foreground leading-tight">
                Administration
              </span>
              <span className="text-xs text-primary-foreground/60">
                Bureau Qualité
              </span>
            </div>
          </div>
          
          <Button variant="ghost" onClick={handleLogout} className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
            <LogOut className="w-4 h-4 mr-2" />
            Déconnexion
          </Button>
        </div>
      </header>

      <main className="container py-8">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total des enquêtes
              </CardTitle>
              <ClipboardList className="w-5 h-5 text-navy" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{surveys.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {activeSurveys} active{activeSurveys > 1 ? 's' : ''}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Réponses collectées
              </CardTitle>
              <Users className="w-5 h-5 text-gold" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{totalResponses}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                Participations enregistrées
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Taux de participation
              </CardTitle>
              <BarChart3 className="w-5 h-5 text-navy" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {totalResponses > 0 ? '100%' : '0%'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Des enquêtes actives
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Gestion des enquêtes
          </h2>
          <Button variant="gold" onClick={() => navigate('/admin/survey/new')}>
            <Plus className="w-4 h-4" />
            Nouvelle enquête
          </Button>
        </div>

        {/* Surveys List */}
        {surveys.length > 0 ? (
          <div className="space-y-4">
            {surveys.map((survey) => (
              <Card key={survey.id} className="border-border/50 hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="text-lg font-display">
                          {survey.title}
                        </CardTitle>
                        <Badge 
                          variant={survey.isActive ? "default" : "secondary"}
                          className={survey.isActive ? "bg-gold/10 text-gold-dark border-gold/20" : ""}
                        >
                          {survey.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-1">
                        {survey.description}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => navigate(`/admin/survey/${survey.id}/stats`)}
                        title="Voir les statistiques"
                      >
                        <BarChart3 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => navigate(`/admin/survey/${survey.id}/edit`)}
                        title="Modifier"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer cette enquête ?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Cette action est irréversible. Toutes les réponses associées seront également perdues.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(survey.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <ClipboardList className="w-4 h-4" />
                      <span>{survey.questions.length} question{survey.questions.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      <span>{getResponseCount(survey.id)} réponse{getResponseCount(survey.id) > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4" />
                      <span>Note moyenne: {getAverageRating(survey.id)}/5</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(survey.startDate).toLocaleDateString('fr-FR')} - {new Date(survey.endDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed border-2 border-border">
            <CardContent className="py-12 text-center">
              <ClipboardList className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                Aucune enquête créée
              </h3>
              <p className="text-muted-foreground mb-4">
                Commencez par créer votre première enquête
              </p>
              <Button variant="gold" onClick={() => navigate('/admin/survey/new')}>
                <Plus className="w-4 h-4" />
                Créer une enquête
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
