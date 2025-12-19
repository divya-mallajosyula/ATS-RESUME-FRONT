import { Check, AlertTriangle } from 'lucide-react';

interface SkillBadgeProps {
  skill: string;
  type?: 'matched' | 'missing' | 'default';
  index?: number;
}

const SkillBadge = ({ skill, type = 'default', index = 0 }: SkillBadgeProps) => {
  const styles = {
    matched: {
      className: 'skill-badge-matched',
      icon: <Check className="w-3 h-3" />
    },
    missing: {
      className: 'skill-badge-missing',
      icon: <AlertTriangle className="w-3 h-3" />
    },
    default: {
      className: 'skill-badge-default',
      icon: <span className="w-1.5 h-1.5 bg-primary rounded-full" />
    }
  };

  const style = styles[type];

  return (
    <span
      className={`${style.className} animate-fade-in`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {style.icon}
      {skill}
    </span>
  );
};

export default SkillBadge;
