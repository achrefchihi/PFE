import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle, Home, ArrowRight } from 'lucide-react';

const ThankYouPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* Success animation */}
        <div className="relative mb-8">
          <div className="absolute inset-0 animate-ping">
            <div className="w-24 h-24 mx-auto rounded-full bg-gold/20" />
          </div>
          <div className="relative w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-gold to-gold-light flex items-center justify-center shadow-gold animate-scale-in">
            <CheckCircle className="w-12 h-12 text-navy-dark" />
          </div>
        </div>

        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4 animate-fade-in-up">
          Merci pour votre participation !
        </h1>
        
        <p className="text-muted-foreground text-lg mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          Vos réponses ont été enregistrées avec succès. Votre feedback nous aide à améliorer continuellement nos services.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <Button variant="navy" size="lg" onClick={() => navigate('/')}>
            <Home className="w-5 h-5" />
            Retour à l'accueil
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate('/')}>
            Répondre à une autre enquête
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Decorative footer */}
        <div className="mt-16 pt-8 border-t border-border/50">
          <p className="text-sm text-muted-foreground">
            Académie Militaire — Bureau Qualité
          </p>
        </div>
      </div>
    </div>
  );
};

export default ThankYouPage;
