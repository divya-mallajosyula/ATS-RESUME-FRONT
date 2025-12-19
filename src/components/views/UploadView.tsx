import { Upload } from 'lucide-react';
import FileUpload from '../FileUpload';
import { Button } from '../ui/button';

interface UploadViewProps {
  uploadedFile: File | null;
  extractedText: string;
  showExtractedText: boolean;
  loading: boolean;
  onFileSelect: (file: File) => void;
  onRemoveFile: () => void;
  onToggleExtractedText: () => void;
  onAnalyze: () => void;
}

const UploadView = ({
  uploadedFile,
  extractedText,
  showExtractedText,
  loading,
  onFileSelect,
  onRemoveFile,
  onToggleExtractedText,
  onAnalyze
}: UploadViewProps) => {
  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Hero Section */}
      <div className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
          Optimize Your Resume for ATS
        </h1>
        <p className="text-lg sm:text-xl text-muted mb-8">
          Upload your resume and match it against job descriptions in seconds
        </p>

        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <span className="feature-pill">✓ Instant Analysis</span>
          <span className="feature-pill">✓ Skill Matching</span>
          <span className="feature-pill">✓ Gap Identification</span>
        </div>
      </div>

      {/* Upload Zone */}
      <div className="mb-6">
        <FileUpload
          onFileSelect={onFileSelect}
          loading={loading}
          uploadedFile={uploadedFile}
          onRemove={onRemoveFile}
        />
      </div>

      {/* Extracted Text Section */}
      {uploadedFile && extractedText && (
        <div className="bg-card rounded-lg border border-primary overflow-hidden mb-6 animate-slide-up">
          <button
            onClick={onToggleExtractedText}
            className="w-full bg-primary text-primary-foreground p-4 flex items-center justify-between hover:bg-primary-dark transition-colors"
          >
            <span className="font-medium">View Extracted Text</span>
            <svg
              className={`w-5 h-5 transition-transform ${showExtractedText ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showExtractedText && (
            <div className="p-4 bg-accent/30 max-h-64 overflow-y-auto">
              <pre className="text-sm text-muted whitespace-pre-wrap font-mono leading-relaxed">
                {extractedText}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Analyze Button */}
      <Button
        onClick={onAnalyze}
        disabled={!uploadedFile || loading}
        className="w-full btn-primary py-6 text-lg font-semibold rounded-lg"
        size="lg"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            Extracting...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Continue to Job Description
          </span>
        )}
      </Button>
    </div>
  );
};

export default UploadView;
