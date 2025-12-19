import { Check } from 'lucide-react';

interface Step {
  label: string;
  completed: boolean;
  current: boolean;
}

interface ProgressIndicatorProps {
  steps: Step[];
}

const ProgressIndicator = ({ steps }: ProgressIndicatorProps) => {
  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((step, index) => (
        <div key={step.label} className="flex items-center">
          {/* Step Circle */}
          <div className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                step.completed
                  ? 'bg-primary'
                  : step.current
                  ? 'bg-primary animate-pulse'
                  : 'bg-card border-2 border-primary'
              }`}
            >
              {step.completed ? (
                <Check className="w-5 h-5 text-primary-foreground" />
              ) : (
                <span className={`font-bold ${step.current ? 'text-primary-foreground' : 'text-primary'}`}>
                  {index + 1}
                </span>
              )}
            </div>
            <span
              className={`ml-2 text-sm font-medium hidden sm:block ${
                step.completed || step.current ? 'text-primary' : 'text-muted'
              }`}
            >
              {step.label}
            </span>
          </div>

          {/* Connecting Line */}
          {index < steps.length - 1 && (
            <div
              className={`w-12 sm:w-24 h-1 mx-2 sm:mx-4 rounded transition-colors duration-300 ${
                steps[index + 1].completed || steps[index + 1].current
                  ? 'bg-primary'
                  : 'bg-border'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default ProgressIndicator;
