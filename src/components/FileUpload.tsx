import { useState, useCallback } from 'react';
import { Upload, FileText, X } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  loading?: boolean;
  uploadedFile?: File | null;
  onRemove?: () => void;
}

const FileUpload = ({ onFileSelect, loading, uploadedFile, onRemove }: FileUploadProps) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  }, [onFileSelect]);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (uploadedFile) {
    return (
      <div className="animate-scale-in">
        <div className="bg-success-light border-l-4 border-success p-4 rounded mb-4">
          <p className="text-success font-medium flex items-center gap-2">
            <span className="text-lg">✓</span> Resume uploaded successfully!
          </p>
        </div>

        <div className="bg-card border border-primary rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">{uploadedFile.name}</p>
              <p className="text-sm text-muted">{formatFileSize(uploadedFile.size)}</p>
            </div>
          </div>
          {onRemove && (
            <button
              onClick={onRemove}
              className="p-2 text-destructive hover:text-destructive/80 hover:bg-destructive-light rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`upload-zone p-12 text-center ${dragActive ? 'upload-zone-active' : ''} ${loading ? 'opacity-50 pointer-events-none' : ''}`}
    >
      <input
        type="file"
        id="file-upload"
        accept=".pdf"
        onChange={handleChange}
        className="hidden"
        disabled={loading}
      />

      <label htmlFor="file-upload" className="cursor-pointer block">
        <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
          <Upload className="w-8 h-8 text-primary" />
        </div>
        <p className="text-xl font-semibold text-foreground mb-2">
          Drag and drop your resume here
        </p>
        <p className="text-muted mb-4">
          or <span className="text-primary underline hover:text-primary-dark transition-colors">browse files</span>
        </p>
        <p className="text-sm text-muted/70">
          PDF only (max 5MB)
        </p>
      </label>
    </div>
  );
};

export default FileUpload;
