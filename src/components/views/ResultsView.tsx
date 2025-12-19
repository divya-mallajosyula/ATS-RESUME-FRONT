import { FileText, Briefcase, Target, CheckCircle2, AlertCircle, List, RefreshCw, Download } from 'lucide-react';
import { Button } from '../ui/button';
import ProgressIndicator from '../ProgressIndicator';
import CircularProgress from '../CircularProgress';
import SkillsCard from '../SkillsCard';

interface AnalysisResults {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  jdSkills: string[];
}

interface ResultsViewProps {
  results: AnalysisResults;
  resumeSkills: string[];
  onNewAnalysis: () => void;
  onDownloadReport: () => void;
}

const ResultsView = ({
  results,
  resumeSkills,
  onNewAnalysis,
  onDownloadReport
}: ResultsViewProps) => {
  const steps = [
    { label: 'Resume Uploaded', completed: true, current: false },
    { label: 'JD Input', completed: true, current: false },
    { label: 'Results', completed: true, current: true }
  ];

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <ProgressIndicator steps={steps} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-1">
            Analysis Complete
          </h2>
          <p className="text-muted text-sm">{today}</p>
        </div>

        <Button
          onClick={onNewAnalysis}
          variant="outline"
          className="btn-outline"
        >
          New Analysis
        </Button>
      </div>

      {/* Score Display */}
      <div className="bg-gradient-to-br from-background to-accent/50 rounded-lg shadow-xl p-8 mb-8 animate-scale-in">
        <CircularProgress score={results.score} />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-background border-2 border-primary rounded-lg p-4 flex items-center gap-4 animate-slide-up stagger-1">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">{resumeSkills.length}</p>
            <p className="text-sm text-muted">Resume Skills</p>
          </div>
        </div>

        <div className="bg-background border-2 border-primary rounded-lg p-4 flex items-center gap-4 animate-slide-up stagger-2">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">{results.jdSkills.length}</p>
            <p className="text-sm text-muted">JD Requirements</p>
          </div>
        </div>

        <div className="bg-background border-2 border-primary rounded-lg p-4 flex items-center gap-4 animate-slide-up stagger-3">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Target className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">
              {results.matchedSkills.length}/{results.jdSkills.length}
            </p>
            <p className="text-sm text-muted">Skills Matched</p>
          </div>
        </div>
      </div>

      {/* Skills Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <SkillsCard
          title="Matched Skills"
          icon={<CheckCircle2 className="w-5 h-5 text-success" />}
          skills={results.matchedSkills}
          type="matched"
          borderColor="border-success"
          emptyMessage="No matching skills found"
        />

        <SkillsCard
          title="Missing Skills"
          icon={<AlertCircle className="w-5 h-5 text-destructive" />}
          skills={results.missingSkills}
          type="missing"
          borderColor="border-destructive"
          recommendation="Consider adding these to your resume"
          emptyMessage="✓ All JD skills matched!"
        />

        <SkillsCard
          title="Your Resume Skills"
          icon={<List className="w-5 h-5 text-primary" />}
          skills={resumeSkills}
          type="default"
          borderColor="border-primary"
          collapsible
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          onClick={onNewAnalysis}
          variant="outline"
          className="flex-1 btn-outline py-6 text-base font-semibold"
          size="lg"
        >
          <RefreshCw className="w-5 h-5 mr-2" />
          Analyze Another
        </Button>

        <Button
          onClick={onDownloadReport}
          className="flex-1 btn-primary py-6 text-base font-semibold"
          size="lg"
        >
          <Download className="w-5 h-5 mr-2" />
          Download Report
        </Button>
      </div>
    </div>
  );
};

export default ResultsView;
