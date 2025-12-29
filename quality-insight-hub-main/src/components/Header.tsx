import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  showAdminLink?: boolean;
}

export const Header = ({ showAdminLink = true }: HeaderProps) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-navy to-navy-light shadow-md">
            <Shield className="h-5 w-5 text-gold" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-semibold text-foreground leading-tight">
              Académie Militaire
            </span>
            <span className="text-xs text-muted-foreground">
              Bureau Qualité
            </span>
          </div>
        </Link>
        
        {showAdminLink && (
          <Link 
            to="/admin/login" 
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Administration
          </Link>
        )}
      </div>
    </header>
  );
};
