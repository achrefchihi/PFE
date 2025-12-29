import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const StarRating = ({ value, onChange, readonly = false, size = 'md' }: StarRatingProps) => {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => !readonly && onChange?.(star)}
          disabled={readonly}
          className={cn(
            'transition-all duration-200',
            readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95',
          )}
        >
          <Star
            className={cn(
              sizeClasses[size],
              'transition-colors duration-200',
              star <= value
                ? 'fill-gold text-gold'
                : 'fill-transparent text-muted-foreground/40 hover:text-gold/60'
            )}
          />
        </button>
      ))}
    </div>
  );
};
