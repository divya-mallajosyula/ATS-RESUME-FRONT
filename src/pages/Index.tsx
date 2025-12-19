import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import UploadView from '@/components/views/UploadView';
import JDInputView from '@/components/views/JDInputView';
import ResultsView from '@/components/views/ResultsView';
import jsPDF from 'jspdf';
import { api } from '@/lib/api';

type ViewType = 'upload' | 'jd-input' | 'results';

interface AnalysisResults {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  jdSkills: string[];
}

const Index = () => {
  const { toast } = useToast();
  
  // State
  const [currentView, setCurrentView] = useState<ViewType>('upload');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [resumeSkills, setResumeSkills] = useState<string[]>([]);
  const [showExtractedText, setShowExtractedText] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResults | null>(null);

  // Handle file selection - now uses real API
  const handleFileSelect = useCallback(async (file: File) => {
    if (file.type !== 'application/pdf') {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF file",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a file smaller than 5MB",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setUploadedFile(file);

    try {
      // Call actual backend API
      const response = await api.uploadResume(file);
      
      setExtractedText(response.extractedText);
      setResumeSkills(response.skills);

      toast({
        title: "Resume uploaded",
        description: `${file.name} has been processed successfully`
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to process resume";
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive"
      });
      setUploadedFile(null);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Handle file removal
  const handleRemoveFile = useCallback(() => {
    setUploadedFile(null);
    setExtractedText('');
    setResumeSkills([]);
    setShowExtractedText(false);
  }, []);

  // Handle continue to JD input
  const handleContinueToJD = useCallback(() => {
    if (!uploadedFile) return;
    setCurrentView('jd-input');
  }, [uploadedFile]);

  // Handle analyze match - now uses real API
  const handleAnalyzeMatch = useCallback(async () => {
    if (jobDescription.length < 50) {
      toast({
        title: "Job description too short",
        description: "Please enter at least 50 characters",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      // Call actual backend API
      const result = await api.analyzeMatch(resumeSkills, jobDescription);

      setAnalysisResults({
        score: result.score,
        matchedSkills: result.matchedSkills,
        missingSkills: result.missingSkills,
        jdSkills: result.jdSkills
      });

      setCurrentView('results');

      toast({
        title: "Analysis complete",
        description: `Your resume matches ${result.score}% of the job requirements`
      });
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Failed to analyze resume",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [jobDescription, resumeSkills, toast]);

  // Handle new analysis
  const handleNewAnalysis = useCallback(() => {
    setCurrentView('upload');
    setUploadedFile(null);
    setExtractedText('');
    setResumeSkills([]);
    setShowExtractedText(false);
    setJobDescription('');
    setAnalysisResults(null);
  }, []);

  // Handle download report as PDF
  const handleDownloadReport = useCallback(async () => {
    if (!analysisResults) return;

    try {
      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageHeight = pdf.internal.pageSize.getHeight();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const margin = 15;
      let yPosition = margin;

      // Set colors
      const primaryColor = [59, 130, 246]; // blue-500
      const accentColor = [107, 114, 128]; // gray-500
      const textColor = [31, 41, 55]; // gray-800

      // Title
      pdf.setFontSize(24);
      pdf.setTextColor(...primaryColor);
      pdf.text('ATS Resume Analysis Report', margin, yPosition);

      yPosition += 12;
      pdf.setFontSize(10);
      pdf.setTextColor(...accentColor);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, yPosition);

      yPosition += 15;

      // Match Score Section
      pdf.setFontSize(14);
      pdf.setTextColor(...primaryColor);
      pdf.text('Match Score', margin, yPosition);

      yPosition += 10;
      pdf.setFontSize(32);
      pdf.setTextColor(...primaryColor);
      pdf.text(`${analysisResults.score}%`, margin, yPosition);

      yPosition += 18;

      // Stats Section
      pdf.setFontSize(12);
      pdf.setTextColor(...primaryColor);
      pdf.text('Overview', margin, yPosition);

      yPosition += 8;
      pdf.setFontSize(10);
      pdf.setTextColor(...textColor);
      
      const stats = [
        `Total JD Requirements: ${analysisResults.jdSkills.length}`,
        `Skills Matched: ${analysisResults.matchedSkills.length}`,
        `Skills Missing: ${analysisResults.missingSkills.length}`,
        `Your Resume Skills: ${resumeSkills.length}`
      ];

      stats.forEach(stat => {
        if (yPosition > pageHeight - margin - 20) {
          pdf.addPage();
          yPosition = margin;
        }
        pdf.text(stat, margin + 5, yPosition);
        yPosition += 7;
      });

      yPosition += 8;

      // Matched Skills Section
      if (analysisResults.matchedSkills.length > 0) {
        if (yPosition > pageHeight - margin - 40) {
          pdf.addPage();
          yPosition = margin;
        }

        pdf.setFontSize(12);
        pdf.setTextColor(...primaryColor);
        pdf.text(`Matched Skills (${analysisResults.matchedSkills.length})`, margin, yPosition);
        yPosition += 8;

        pdf.setFontSize(10);
        pdf.setTextColor(...textColor);
        analysisResults.matchedSkills.forEach(skill => {
          if (yPosition > pageHeight - margin - 10) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(`• ${skill}`, margin + 5, yPosition);
          yPosition += 6;
        });
      }

      yPosition += 5;

      // Missing Skills Section
      if (analysisResults.missingSkills.length > 0) {
        if (yPosition > pageHeight - margin - 40) {
          pdf.addPage();
          yPosition = margin;
        }

        pdf.setFontSize(12);
        pdf.setTextColor(220, 38, 38); // red-600
        pdf.text(`Missing Skills (${analysisResults.missingSkills.length})`, margin, yPosition);
        yPosition += 8;

        pdf.setFontSize(10);
        pdf.setTextColor(...textColor);
        analysisResults.missingSkills.forEach(skill => {
          if (yPosition > pageHeight - margin - 10) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(`• ${skill}`, margin + 5, yPosition);
          yPosition += 6;
        });
      }

      yPosition += 5;

      // Recommendations Section
      if (yPosition > pageHeight - margin - 30) {
        pdf.addPage();
        yPosition = margin;
      }

      pdf.setFontSize(12);
      pdf.setTextColor(...primaryColor);
      pdf.text('Recommendations', margin, yPosition);
      yPosition += 8;

      pdf.setFontSize(10);
      pdf.setTextColor(...textColor);

      if (analysisResults.missingSkills.length > 0) {
        const recommendationText = 'Consider adding the following skills to your resume if you have experience with them:';
        const wrappedText = pdf.splitTextToSize(recommendationText, pageWidth - 2 * margin);
        wrappedText.forEach(line => {
          if (yPosition > pageHeight - margin - 10) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(line, margin, yPosition);
          yPosition += 6;
        });
        yPosition += 4;

        analysisResults.missingSkills.forEach(skill => {
          if (yPosition > pageHeight - margin - 10) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(`• ${skill}`, margin + 5, yPosition);
          yPosition += 6;
        });
      } else {
        const congratsText = '✓ Great job! Your resume covers all the required skills.';
        const wrappedText = pdf.splitTextToSize(congratsText, pageWidth - 2 * margin);
        wrappedText.forEach(line => {
          pdf.text(line, margin, yPosition);
          yPosition += 6;
        });
      }

      // Save PDF
      pdf.save('ats-analysis-report.pdf');

      toast({
        title: "PDF Downloaded",
        description: "Your analysis report has been saved as PDF"
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "Error",
        description: "Failed to generate PDF",
        variant: "destructive"
      });
    }
  }, [analysisResults, resumeSkills, toast]);

  return (
    <main className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-4">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm font-medium text-primary">ATS Resume Analyzer</span>
          </div>
        </div>

        {/* Views */}
        {currentView === 'upload' && (
          <UploadView
            uploadedFile={uploadedFile}
            extractedText={extractedText}
            showExtractedText={showExtractedText}
            loading={loading}
            onFileSelect={handleFileSelect}
            onRemoveFile={handleRemoveFile}
            onToggleExtractedText={() => setShowExtractedText(!showExtractedText)}
            onAnalyze={handleContinueToJD}
          />
        )}

        {currentView === 'jd-input' && (
          <JDInputView
            jobDescription={jobDescription}
            loading={loading}
            onJobDescriptionChange={setJobDescription}
            onAnalyze={handleAnalyzeMatch}
            onBack={() => setCurrentView('upload')}
          />
        )}

        {currentView === 'results' && analysisResults && (
          <ResultsView
            results={analysisResults}
            resumeSkills={resumeSkills}
            onNewAnalysis={handleNewAnalysis}
            onDownloadReport={handleDownloadReport}
          />
        )}
      </div>
    </main>
  );
};

export default Index;
