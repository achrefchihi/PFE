import { Survey } from '@/types/survey';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SurveyCardProps {
  survey: Survey;
}

export const SurveyCard = ({ survey }: SurveyCardProps) => {
  const questionsCount = survey.questions.length;

  return (
    <Card className="group overflow-hidden border-border/50 bg-card shadow-md hover:shadow-elegant transition-all duration-300 hover:-translate-y-1">
      <div className="h-1.5 bg-gradient-to-r from-navy via-navy-light to-gold" />
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <CardTitle className="text-xl font-display text-foreground group-hover:text-navy transition-colors">
              {survey.title}
            </CardTitle>
            <CardDescription className="mt-2 line-clamp-2 text-muted-foreground">
              {survey.description}
            </CardDescription>
          </div>
          <Badge variant="secondary" className="shrink-0 bg-gold/10 text-gold-dark border-gold/20">
            Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4" />
            <span>{questionsCount} question{questionsCount > 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>Jusqu'au {new Date(survey.endDate).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>
        <Link to={`/survey/${survey.id}`}>
          <Button variant="gold" className="w-full group/btn">
            <span>Participer à l'enquête</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};
