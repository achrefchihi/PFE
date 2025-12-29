import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { StarRating } from '@/components/StarRating';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getSurveyById, saveResponse } from '@/lib/api';
import { Survey, SurveyResponse, Question } from '@/types/survey';
import { ArrowLeft, Send, User, Mail, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const SurveyFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [respondentName, setRespondentName] = useState('');
  const [respondentEmail, setRespondentEmail] = useState('');
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadSurvey = async () => {
      if (id) {
        const foundSurvey = await getSurveyById(id);
        if (foundSurvey) {
          setSurvey(foundSurvey);
          // Initialize answers
          const initialAnswers: Record<string, string | number> = {};
          foundSurvey.questions.forEach((q) => {
            if (q.type === 'rating') {
              initialAnswers[q.id] = 0;
            } else {
              initialAnswers[q.id] = '';
            }
          });
          setAnswers(initialAnswers);
        }
      }
    };
    loadSurvey();
  }, [id]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (survey) {
      survey.questions.forEach((question) => {
        if (question.required) {
          const answer = answers[question.id];
          if (question.type === 'rating' && (!answer || answer === 0)) {
            newErrors[question.id] = 'Cette question est obligatoire';
          } else if (question.type !== 'rating' && !answer) {
            newErrors[question.id] = 'Cette question est obligatoire';
          }
        }
      });
    }

    if (respondentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(respondentEmail)) {
      newErrors['email'] = 'Veuillez entrer une adresse email valide';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !survey) {
      toast({
        title: "Erreur de validation",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    // Simulate network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    const response: SurveyResponse = {
      id: Date.now().toString(),
      surveyId: survey.id,
      respondentName: respondentName || undefined,
      respondentEmail: respondentEmail || undefined,
      answers,
      submittedAt: new Date().toISOString(),
    };

    await saveResponse(response);
    navigate('/thank-you');
  };

  const updateAnswer = (questionId: string, value: string | number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    if (errors[questionId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[questionId];
        return newErrors;
      });
    }
  };

  const renderQuestion = (question: Question, index: number) => {
    const hasError = errors[question.id];

    return (
      <div 
        key={question.id} 
        className={`p-6 rounded-xl border transition-all duration-200 ${
          hasError 
            ? 'border-destructive/50 bg-destructive/5' 
            : 'border-border/50 bg-card hover:border-border'
        }`}
      >
        <div className="flex items-start gap-3 mb-4">
          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-navy to-navy-light text-primary-foreground font-semibold text-sm flex items-center justify-center">
            {index + 1}
          </span>
          <div className="flex-1">
            <Label className="text-base font-medium text-foreground">
              {question.text}
              {question.required && <span className="text-destructive ml-1">*</span>}
            </Label>
          </div>
        </div>

        <div className="ml-11">
          {question.type === 'rating' && (
            <div className="py-2">
              <StarRating
                value={answers[question.id] as number}
                onChange={(value) => updateAnswer(question.id, value)}
              />
            </div>
          )}

          {question.type === 'text' && (
            <Input
              value={answers[question.id] as string}
              onChange={(e) => updateAnswer(question.id, e.target.value)}
              placeholder="Votre réponse..."
              className="max-w-md"
            />
          )}

          {question.type === 'comment' && (
            <Textarea
              value={answers[question.id] as string}
              onChange={(e) => updateAnswer(question.id, e.target.value)}
              placeholder="Écrivez votre commentaire ici..."
              rows={4}
              className="resize-none"
            />
          )}

          {question.type === 'multiple_choice' && question.options && (
            <RadioGroup
              value={answers[question.id] as string}
              onValueChange={(value) => updateAnswer(question.id, value)}
              className="space-y-2"
            >
              {question.options.map((option) => (
                <div key={option.id} className="flex items-center space-x-3">
                  <RadioGroupItem value={option.id} id={option.id} />
                  <Label htmlFor={option.id} className="font-normal cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {hasError && (
            <div className="flex items-center gap-2 mt-3 text-sm text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span>{hasError}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (!survey) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-16 text-center">
          <h1 className="text-2xl font-display font-bold text-foreground mb-4">
            Enquête non trouvée
          </h1>
          <Button variant="outline" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour à l'accueil
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Survey Header */}
      <section className="gradient-hero py-12">
        <div className="container">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux enquêtes
          </Button>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-3">
            {survey.title}
          </h1>
          <p className="text-primary-foreground/80 max-w-2xl">
            {survey.description}
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="py-10">
        <div className="container max-w-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Optional respondent info */}
            <Card className="border-border/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-display">Informations (optionnel)</CardTitle>
                <CardDescription>
                  Ces informations sont facultatives. Vous pouvez répondre de manière anonyme.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    Nom complet
                  </Label>
                  <Input
                    id="name"
                    value={respondentName}
                    onChange={(e) => setRespondentName(e.target.value)}
                    placeholder="Votre nom (optionnel)"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={respondentEmail}
                    onChange={(e) => {
                      setRespondentEmail(e.target.value);
                      if (errors['email']) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors['email'];
                          return newErrors;
                        });
                      }
                    }}
                    placeholder="votre@email.com (optionnel)"
                    className={errors['email'] ? 'border-destructive' : ''}
                  />
                  {errors['email'] && (
                    <p className="text-sm text-destructive">{errors['email']}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Questions */}
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-foreground">
                Questions
              </h2>
              {survey.questions.map((question, index) => renderQuestion(question, index))}
            </div>

            {/* Submit */}
            <div className="pt-4">
              <Button 
                type="submit" 
                variant="hero" 
                size="xl" 
                className="w-full md:w-auto"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-navy-dark/30 border-t-navy-dark rounded-full animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Soumettre mes réponses
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

export default SurveyFormPage;
