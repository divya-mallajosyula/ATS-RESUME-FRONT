import { ReactNode, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SkillBadge from './SkillBadge';

interface SkillsCardProps {
  title: string;
  icon: ReactNode;
  skills: string[];
  type: 'matched' | 'missing' | 'default';
  borderColor: string;
  collapsible?: boolean;
  recommendation?: string;
  emptyMessage?: string;
}

const SkillsCard = ({
  title,
  icon,
  skills,
  type,
  borderColor,
  collapsible = false,
  recommendation,
  emptyMessage
}: SkillsCardProps) => {
  const [isOpen, setIsOpen] = useState(!collapsible);

  const headerBgColors = {
    matched: 'border-b-success/20',
    missing: 'border-b-destructive/20',
    default: 'border-b-primary/20'
  };

  const countBgColors = {
    matched: 'bg-success',
    missing: 'bg-destructive',
    default: 'bg-primary'
  };

  return (
    <div className={`bg-background rounded-lg shadow-lg overflow-hidden border-l-4 ${borderColor} animate-slide-up`}>
      {/* Header */}
      {collapsible ? (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full bg-card p-4 border-b-2 ${headerBgColors[type]} 
                     hover:bg-accent/50 transition flex items-center justify-between`}
        >
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="font-bold text-foreground">{title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className={`${countBgColors[type]} text-primary-foreground px-3 py-1 rounded-full text-sm font-bold`}>
              {skills.length}
            </span>
            <ChevronDown
              className={`w-5 h-5 text-primary transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </div>
        </button>
      ) : (
        <div className={`bg-card p-4 border-b-2 ${headerBgColors[type]}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {icon}
              <h3 className="font-bold text-foreground">{title}</h3>
            </div>
            <span className={`${countBgColors[type]} text-primary-foreground px-3 py-1 rounded-full text-sm font-bold`}>
              {skills.length}
            </span>
          </div>
        </div>
      )}

      {/* Recommendation Banner */}
      {recommendation && skills.length > 0 && isOpen && (
        <div className="bg-destructive-light border-b border-destructive/20 p-3">
          <p className="text-xs text-destructive flex items-center gap-1">
            💡 {recommendation}
          </p>
        </div>
      )}

      {/* Content */}
      {isOpen && (
        <div className="p-4 max-h-64 overflow-y-auto">
          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <SkillBadge key={skill} skill={skill} type={type} index={index} />
              ))}
            </div>
          ) : (
            <p className={`text-sm text-center py-4 font-medium ${type === 'missing' ? 'text-success' : 'text-muted'}`}>
              {emptyMessage || 'No skills found'}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default SkillsCard;
