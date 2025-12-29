import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { SurveyCard } from '@/components/SurveyCard';
import { getActiveSurveys } from '@/lib/api';
import { Survey } from '@/types/survey';
import { ClipboardCheck, Users, Award } from 'lucide-react';

const Index = () => {
  const [surveys, setSurveys] = useState<Survey[]>([]);

  useEffect(() => {
    const loadSurveys = async () => {
      const data = await getActiveSurveys();
      setSurveys(data);
    };
    loadSurveys();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero py-16 md:py-24">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAzMHYySDI0di0yaDEyek0zNiAyNnYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 border border-gold/20 text-gold mb-6 animate-fade-in">
              <Award className="w-4 h-4" />
              <span className="text-sm font-medium">Bureau Qualité</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 animate-fade-in-up">
              Bienvenue à l'Académie Militaire
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              Votre avis est précieux. Participez à nos enquêtes qualité pour nous aider à améliorer constamment nos services et votre expérience.
            </p>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Stats Section */}
      <section className="py-8 border-b border-border/50">
        <div className="container">
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
            <div className="text-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="flex justify-center mb-2">
                <div className="p-3 rounded-xl bg-gold/10">
                  <ClipboardCheck className="w-6 h-6 text-gold" />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground">{surveys.length}</div>
              <div className="text-sm text-muted-foreground">Enquêtes actives</div>
            </div>
            <div className="text-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="flex justify-center mb-2">
                <div className="p-3 rounded-xl bg-navy/10">
                  <Users className="w-6 h-6 text-navy" />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground">100%</div>
              <div className="text-sm text-muted-foreground">Anonymat garanti</div>
            </div>
            <div className="text-center animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <div className="flex justify-center mb-2">
                <div className="p-3 rounded-xl bg-gold/10">
                  <Award className="w-6 h-6 text-gold" />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground">5 min</div>
              <div className="text-sm text-muted-foreground">Temps moyen</div>
            </div>
          </div>
        </div>
      </section>

      {/* Surveys Section */}
      <section className="py-12 md:py-16">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-foreground mb-3">
              Enquêtes Disponibles
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Sélectionnez une enquête ci-dessous pour partager votre avis et contribuer à l'amélioration de nos services.
            </p>
          </div>

          {surveys.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
              {surveys.map((survey, index) => (
                <div 
                  key={survey.id} 
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${0.1 * index}s` }}
                >
                  <SurveyCard survey={survey} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-2xl border border-border/50">
              <ClipboardCheck className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                Aucune enquête disponible
              </h3>
              <p className="text-muted-foreground">
                Il n'y a pas d'enquêtes actives pour le moment. Revenez plus tard.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border/50 bg-muted/30">
        <div className="container text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Académie Militaire — Bureau Qualité
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
