import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import ProgressIndicator from '../ProgressIndicator';

interface JDInputViewProps {
  jobDescription: string;
  loading: boolean;
  onJobDescriptionChange: (value: string) => void;
  onAnalyze: () => void;
  onBack: () => void;
}

const JDInputView = ({
  jobDescription,
  loading,
  onJobDescriptionChange,
  onAnalyze,
  onBack
}: JDInputViewProps) => {
  const steps = [
    { label: 'Resume Uploaded', completed: true, current: false },
    { label: 'JD Input', completed: false, current: true },
    { label: 'Results', completed: false, current: false }
  ];

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <ProgressIndicator steps={steps} />

      {/* Header */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-primary hover:text-primary-dark mb-4 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Upload</span>
        </button>

        <h2 className="text-3xl font-bold text-foreground mb-2">
          Paste Job Description
        </h2>
        <p className="text-muted">
          Copy and paste the complete job description to analyze skill match
        </p>
      </div>

      {/* Textarea Card */}
      <div className="bg-card rounded-lg shadow-lg p-6 mb-6 animate-slide-up">
        <textarea
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder={`Paste the complete job description here...

Example:
We are looking for a Senior Full Stack Developer with experience in:
- React, Node.js, MongoDB
- AWS cloud services
- Agile development methodologies
...`}
          className="w-full min-h-[300px] p-4 border-2 border-border rounded-lg
                     focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                     text-foreground placeholder:text-muted/50 resize-y transition-all bg-background"
        />

        {/* Character Counter */}
        <div className="flex justify-between items-center mt-3">
          <span className={`text-sm font-medium transition-colors ${
            jobDescription.length > 100 ? 'text-primary' : 'text-muted'
          }`}>
            {jobDescription.length} characters
            {jobDescription.length < 50 && jobDescription.length > 0 && (
              <span className="text-destructive ml-2">(minimum 50 required)</span>
            )}
          </span>

          {jobDescription.length > 0 && (
            <button
              onClick={() => onJobDescriptionChange('')}
              className="text-sm text-destructive hover:text-destructive/80 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          onClick={() => onJobDescriptionChange('')}
          variant="outline"
          className="flex-1 btn-outline py-6 text-base font-semibold"
          size="lg"
        >
          Clear
        </Button>

        <Button
          onClick={onAnalyze}
          disabled={jobDescription.length < 50 || loading}
          className="flex-1 btn-primary py-6 text-base font-semibold"
          size="lg"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              Analyzing Match...
            </span>
          ) : (
            'Analyze Match'
          )}
        </Button>
      </div>
    </div>
  );
};

export default JDInputView;
