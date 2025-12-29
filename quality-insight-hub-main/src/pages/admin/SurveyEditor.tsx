import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getSurveyById, saveSurvey, isAdminAuthenticated } from '@/lib/api';
import { Survey, Question, QuestionType, QuestionOption } from '@/types/survey';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  GripVertical,
  Star,
  MessageSquare,
  List,
  Type
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const questionTypeIcons: Record<QuestionType, React.ReactNode> = {
  rating: <Star className="w-4 h-4" />,
  text: <Type className="w-4 h-4" />,
  comment: <MessageSquare className="w-4 h-4" />,
  multiple_choice: <List className="w-4 h-4" />,
};

const questionTypeLabels: Record<QuestionType, string> = {
  rating: 'Notation (étoiles)',
  text: 'Texte court',
  comment: 'Commentaire long',
  multiple_choice: 'Choix multiple',
};

const SurveyEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = id !== 'new';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate('/admin/login');
      return;
    }

    const loadSurvey = async () => {
      if (isEditing && id) {
        const survey = await getSurveyById(id);
        if (survey) {
          setTitle(survey.title);
          setDescription(survey.description);
          setStartDate(survey.startDate);
          setEndDate(survey.endDate);
          setIsActive(survey.isActive);
          setQuestions(survey.questions);
        }
      } else {
        // Set default dates
        const today = new Date();
        const nextYear = new Date(today);
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        setStartDate(today.toISOString().split('T')[0]);
        setEndDate(nextYear.toISOString().split('T')[0]);
      }
    };
    loadSurvey();
  }, [id, isEditing, navigate]);

  const addQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: `q${Date.now()}`,
      type,
      text: '',
      required: true,
      options: type === 'multiple_choice' ? [
        { id: `o${Date.now()}_1`, label: '' },
        { id: `o${Date.now()}_2`, label: '' },
      ] : undefined,
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (index: number, updates: Partial<Question>) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], ...updates };
    setQuestions(newQuestions);
  };

  const deleteQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const addOption = (questionIndex: number) => {
    const question = questions[questionIndex];
    if (question.options) {
      const newOptions = [...question.options, { id: `o${Date.now()}`, label: '' }];
      updateQuestion(questionIndex, { options: newOptions });
    }
  };

  const updateOption = (questionIndex: number, optionIndex: number, label: string) => {
    const question = questions[questionIndex];
    if (question.options) {
      const newOptions = [...question.options];
      newOptions[optionIndex] = { ...newOptions[optionIndex], label };
      updateQuestion(questionIndex, { options: newOptions });
    }
  };

  const deleteOption = (questionIndex: number, optionIndex: number) => {
    const question = questions[questionIndex];
    if (question.options && question.options.length > 2) {
      const newOptions = question.options.filter((_, i) => i !== optionIndex);
      updateQuestion(questionIndex, { options: newOptions });
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Erreur",
        description: "Le titre de l'enquête est obligatoire",
        variant: "destructive",
      });
      return;
    }

    if (questions.length === 0) {
      toast({
        title: "Erreur",
        description: "Ajoutez au moins une question",
        variant: "destructive",
      });
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].text.trim()) {
        toast({
          title: "Erreur",
          description: `La question ${i + 1} n'a pas de texte`,
          variant: "destructive",
        });
        return;
      }

      if (questions[i].type === 'multiple_choice') {
        const hasEmptyOption = questions[i].options?.some(o => !o.label.trim());
        if (hasEmptyOption) {
          toast({
            title: "Erreur",
            description: `La question ${i + 1} a des options vides`,
            variant: "destructive",
          });
          return;
        }
      }
    }

    setIsSaving(true);

    await new Promise(resolve => setTimeout(resolve, 500));

    const survey: Survey = {
      id: isEditing && id ? id : Date.now().toString(),
      title,
      description,
      questions,
      startDate,
      endDate,
      isActive,
      createdAt: new Date().toISOString(),
    };

    await saveSurvey(survey);
    
    toast({
      title: isEditing ? "Enquête modifiée" : "Enquête créée",
      description: "Les modifications ont été enregistrées",
    });

    navigate('/admin/dashboard');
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
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-navy-dark/30 border-t-navy-dark rounded-full animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Enregistrer
              </>
            )}
          </Button>
        </div>
      </header>

      <main className="container py-8 max-w-4xl">
        <h1 className="font-display text-3xl font-bold text-foreground mb-8">
          {isEditing ? 'Modifier l\'enquête' : 'Nouvelle enquête'}
        </h1>

        {/* Basic Info */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-display">Informations générales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre de l'enquête *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Évaluation de la visite"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez l'objectif de cette enquête..."
                rows={3}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startDate">Date de début</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Date de fin</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <Label htmlFor="active">Enquête active</Label>
                <p className="text-sm text-muted-foreground">
                  Les enquêtes actives sont visibles par les utilisateurs
                </p>
              </div>
              <Switch
                id="active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          </CardContent>
        </Card>

        {/* Questions */}
        <Card className="border-border/50 mb-6">
          <CardHeader>
            <CardTitle className="text-lg font-display">Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((question, index) => (
              <div 
                key={question.id}
                className="p-4 rounded-lg border border-border/50 bg-muted/30 space-y-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex items-center gap-2 pt-2">
                    <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                    <span className="w-6 h-6 rounded-full bg-navy text-primary-foreground text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <Input
                          value={question.text}
                          onChange={(e) => updateQuestion(index, { text: e.target.value })}
                          placeholder="Texte de la question"
                        />
                      </div>
                      <Select
                        value={question.type}
                        onValueChange={(value: QuestionType) => updateQuestion(index, { 
                          type: value,
                          options: value === 'multiple_choice' ? [
                            { id: `o${Date.now()}_1`, label: '' },
                            { id: `o${Date.now()}_2`, label: '' },
                          ] : undefined,
                        })}
                      >
                        <SelectTrigger className="w-48">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(Object.keys(questionTypeLabels) as QuestionType[]).map((type) => (
                            <SelectItem key={type} value={type}>
                              <div className="flex items-center gap-2">
                                {questionTypeIcons[type]}
                                {questionTypeLabels[type]}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {question.type === 'multiple_choice' && question.options && (
                      <div className="pl-4 space-y-2">
                        {question.options.map((option, optionIndex) => (
                          <div key={option.id} className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full border-2 border-border" />
                            <Input
                              value={option.label}
                              onChange={(e) => updateOption(index, optionIndex, e.target.value)}
                              placeholder={`Option ${optionIndex + 1}`}
                              className="flex-1"
                            />
                            {question.options && question.options.length > 2 && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteOption(index, optionIndex)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addOption(index)}
                          className="mt-2"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Ajouter une option
                        </Button>
                      </div>
                    )}

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`required-${question.id}`}
                          checked={question.required}
                          onCheckedChange={(checked) => updateQuestion(index, { required: checked })}
                        />
                        <Label htmlFor={`required-${question.id}`} className="text-sm">
                          Obligatoire
                        </Label>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteQuestion(index)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}

            {/* Add Question Buttons */}
            <div className="flex flex-wrap gap-2 pt-4">
              {(Object.keys(questionTypeLabels) as QuestionType[]).map((type) => (
                <Button
                  key={type}
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion(type)}
                >
                  {questionTypeIcons[type]}
                  <span className="ml-2">{questionTypeLabels[type]}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default SurveyEditor;
