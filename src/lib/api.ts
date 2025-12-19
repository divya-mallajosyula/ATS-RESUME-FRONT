// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface AnalysisResults {
  id?: string;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  jdSkills: string[];
  createdAt?: string;
}

export interface AnalysisHistoryResponse {
  analyses: AnalysisResults[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface StatisticsData {
  totalAnalyses: number;
  averageScore: number;
  totalSkillsMatched: number;
  commonMissingSkills: string[];
  topMatchedSkills: string[];
}

export interface UploadResumeResponse {
  id?: string;
  fileName?: string;
  extractedText: string;
  skills: string[];
  uploadedAt?: string;
}

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  try {
    if (!response.ok) {
      const contentType = response.headers.get('content-type');
      let error: any = { message: response.statusText };
      
      if (contentType?.includes('application/json')) {
        try {
          error = await response.json();
        } catch {
          // Couldn't parse JSON error
        }
      }
      
      throw new Error(error.message || `API error: ${response.status} ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    
    if (!contentType?.includes('application/json')) {
      throw new Error('Invalid response type from server');
    }

    const json = await response.json();

    // Handle different response structures
    if (json && typeof json === 'object') {
      // If response has a 'data' field, return that
      if ('data' in json) {
        return json.data;
      }
      // If response has a 'result' field, return that
      if ('result' in json) {
        return json.result;
      }
      // Otherwise return the whole response
      return json;
    }

    return json;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

/**
 * Upload a PDF resume and extract skills
 */
export async function uploadResume(file: File): Promise<UploadResumeResponse> {
  const formData = new FormData();
  formData.append('resume', file);

  try {
    const response = await fetch(`${API_BASE_URL}/api/upload-resume`, {
      method: 'POST',
      body: formData,
    });

    const data = await handleResponse<any>(response);
    
    console.log('Upload response:', data);
    
    // Map backend response to our interface
    // Backend returns: text, extractedText, skills, stats
    const extractedText = data?.extractedText || data?.text || '';
    const skills = data?.skills || [];
    
    const result: UploadResumeResponse = {
      extractedText,
      skills,
      fileName: file.name,
      id: data?.id,
      uploadedAt: data?.uploadedAt,
    };
    
    console.log('Processed upload result:', result);
    
    return result;
  } catch (error) {
    console.error('Resume upload failed:', error);
    throw error;
  }
}

/**
 * Analyze resume against job description
 */
export async function analyzeMatch(
  resumeSkills: string[],
  jobDescription: string
): Promise<AnalysisResults> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analyze-match`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        resume_skills: resumeSkills,
        job_description: jobDescription,
      }),
    });

    const data = await handleResponse<any>(response);
    
    console.log('Analysis response:', data);
    
    // Map backend response to our interface
    // Backend returns: score, matched_skills, missing_skills, jd_skills, total_jd_skills, total_matched
    const score = data?.score ?? 0;
    const matchedSkills = data?.matched_skills ?? [];
    const missingSkills = data?.missing_skills ?? [];
    const jdSkills = data?.jd_skills ?? [];
    
    const result: AnalysisResults = {
      score: Math.round(score),
      matchedSkills: Array.isArray(matchedSkills) ? matchedSkills : [],
      missingSkills: Array.isArray(missingSkills) ? missingSkills : [],
      jdSkills: Array.isArray(jdSkills) ? jdSkills : [],
      id: data?.analysis_id,
      createdAt: new Date().toISOString(),
    };
    
    console.log('Processed analysis result:', result);
    
    return result;
  } catch (error) {
    console.error('Analysis failed:', error);
    throw error;
  }
}

/**
 * Get analysis history with pagination
 */
export async function getAnalysisHistory(
  page: number = 1,
  limit: number = 10
): Promise<AnalysisHistoryResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });

  const response = await fetch(
    `${API_BASE_URL}/api/analysis-history?${params}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const data = await handleResponse<{ data: AnalysisHistoryResponse }>(response);
  return data.data;
}

/**
 * Get specific analysis by ID
 */
export async function getAnalysis(id: string): Promise<AnalysisResults> {
  const response = await fetch(`${API_BASE_URL}/api/analysis/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const data = await handleResponse<{ data: AnalysisResults }>(response);
  return data.data;
}

/**
 * Delete analysis by ID
 */
export async function deleteAnalysis(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/analysis/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  await handleResponse<{ message: string }>(response);
}

/**
 * Get overall statistics
 */
export async function getStatistics(): Promise<StatisticsData> {
  const response = await fetch(`${API_BASE_URL}/api/statistics`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const data = await handleResponse<{ data: StatisticsData }>(response);
  return data.data;
}

/**
 * Health check endpoint
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Default export with all functions
export const api = {
  uploadResume,
  analyzeMatch,
  getAnalysisHistory,
  getAnalysis,
  deleteAnalysis,
  getStatistics,
  healthCheck,
};
