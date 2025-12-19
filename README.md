# Skill Match Navigator

A modern web application that analyzes your resume against job descriptions to identify skill matches, gaps, and provide personalized recommendations for career growth.

## Features

- **Resume Upload**: Upload PDF resumes for automated skill extraction
- **Job Description Analysis**: Input job descriptions to extract required skills
- **Match Analysis**: Get detailed analysis of matched and missing skills
- **Match Score**: Visual representation of your resume match percentage
- **PDF Reports**: Download comprehensive analysis reports in PDF format
- **Skill Recommendations**: Get personalized suggestions based on missing skills
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/ui
- **PDF Generation**: jsPDF
- **Form Management**: React Hook Form
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router
- **Toast Notifications**: Sonner

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Steps

1. Clone the repository:
```bash
git clone <repository-url>
cd skill-match-navigator-main
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env and set VITE_API_URL to your backend API URL
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:8080`

## Usage

### Step 1: Upload Resume
- Click on the upload area or select a PDF file
- The application will extract skills from your resume automatically
- You can view the extracted text before proceeding

### Step 2: Input Job Description
- Paste the job description you want to analyze
- Enter at least 50 characters for valid analysis
- Click "Analyze" to proceed

### Step 3: View Results
- See your match percentage in a circular progress indicator
- View matched skills (green)
- Identify missing skills (red)
- Review all your resume skills

### Step 4: Download Report
- Click "Download Report" to generate a PDF
- The report includes all analysis details and recommendations

## Project Structure

```
skill-match-navigator-main/
├── src/
│   ├── components/
│   │   ├── CircularProgress.tsx       # Match score display
│   │   ├── FileUpload.tsx             # PDF upload component
│   │   ├── LoadingSpinner.tsx         # Loading state indicator
│   │   ├── NavLink.tsx                # Navigation component
│   │   ├── ProgressIndicator.tsx      # Step progress indicator
│   │   ├── SkillBadge.tsx             # Individual skill badge
│   │   ├── SkillsCard.tsx             # Skills container component
│   │   ├── ui/                        # Shadcn UI components
│   │   └── views/
│   │       ├── JDInputView.tsx        # Job description input view
│   │       ├── ResultsView.tsx        # Analysis results display
│   │       └── UploadView.tsx         # Resume upload view
│   ├── hooks/
│   │   ├── use-mobile.tsx             # Mobile detection hook
│   │   └── use-toast.ts               # Toast notification hook
│   ├── lib/
│   │   └── utils.ts                   # Utility functions
│   ├── pages/
│   │   ├── Index.tsx                  # Main application logic
│   │   └── NotFound.tsx               # 404 page
│   ├── App.tsx                        # App wrapper
│   └── main.tsx                       # Entry point
├── public/
│   └── robots.txt
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
└── README.md
```

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run build:dev` - Build in development mode
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint to check code quality

## API Endpoints

### General Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API information |
| GET | `/health` | Health check |

### Upload Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload-resume` | Upload PDF and extract text + skills |
| POST | `/api/validate-pdf` | Validate PDF without processing |

**Upload Request:**
```
POST /api/upload-resume
Content-Type: multipart/form-data

Fields: resume, file, pdf, document, or upload
```

**Upload Response:**
```json
{
  "success": true,
  "text": "...",
  "extractedText": "...",
  "skills": ["Python", "JavaScript"],
  "message": "Successfully extracted text and skills",
  "stats": {
    "character_count": 2500,
    "word_count": 450,
    "skill_count": 4
  }
}
```

### Analysis Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze-match` | Analyze resume vs job description |
| GET | `/api/analysis-history` | Get analysis history (paginated) |
| GET | `/api/analysis/<id>` | Get specific analysis |
| DELETE | `/api/analysis/<id>` | Delete analysis |
| GET | `/api/statistics` | Get overall statistics |

**Analyze Request:**
```json
{
  "resume_skills": ["Python", "JavaScript"],
  "job_description": "Looking for...",
  "resume_text": "..." // optional
}
```

**Analyze Response:**
```json
{
  "success": true,
  "analysis_id": "...",
  "score": 75.5,
  "matched_skills": ["Python"],
  "missing_skills": ["React"],
  "jd_skills": ["Python", "React"],
  "total_jd_skills": 2,
  "total_matched": 1,
  "message": "Match score: 75.5%"
}
```

### Field Name Variations

The API supports multiple field name formats:

**Upload Request:**
- `file`, `resume`, `pdf`, `document`, `upload`

**Analysis Request:**
- `resume_skills` → `skills` or `resumeSkills`
- `job_description` → `jobDescription` or `description`
- `resume_text` → `resumeText` or `text` or `extractedText`

## API Integration

### Using the API Service

The project includes a built-in API service layer at `src/lib/api.ts` for communicating with your backend.

#### Configuration

Set the API base URL in your `.env` file:
```env
VITE_API_URL=http://your-backend-url:port
```

#### Usage Examples

```typescript
import { api } from '@/lib/api';

// Upload resume
const resumeData = await api.uploadResume(file);

// Analyze match
const analysis = await api.analyzeMatch(resumeSkills, jobDescription);

// Get analysis history
const history = await api.getAnalysisHistory(page, limit);

// Get specific analysis
const result = await api.getAnalysis(analysisId);

// Delete analysis
await api.deleteAnalysis(analysisId);

// Get statistics
const stats = await api.getStatistics();

// Health check
const isHealthy = await api.healthCheck();
```

### Error Handling

All API calls throw errors that can be caught and handled:

```typescript
try {
  const result = await api.analyzeMatch(skills, jobDescription);
} catch (error) {
  console.error('Analysis failed:', error.message);
}
```

### Resume Upload
- Supports PDF file uploads (up to 5MB)
- Automatic skill extraction using predefined skill database
- Preview extracted text from resume

### Job Description Analysis
- Parse job descriptions to identify required skills
- Support for various skill names and synonyms
- Detailed skill matching algorithm

### Analysis Report
- Match percentage calculation
- Categorized skill breakdown
- PDF export with professional formatting
- Recommendations for skill development

## Skills Database

The application includes a comprehensive database of technical and professional skills including:

- **Languages**: JavaScript, TypeScript, Python, Java, C++, etc.
- **Frontend**: React, Vue.js, Angular, Next.js, HTML, CSS, Tailwind
- **Backend**: Node.js, Express.js, FastAPI, Django, etc.
- **Cloud**: AWS, Azure, GCP, Docker, Kubernetes
- **Databases**: SQL, MongoDB, PostgreSQL, Redis
- **Tools**: Git, CI/CD, Jira, GitHub, GitLab
- **Soft Skills**: Agile, Scrum, Communication, Leadership, Problem Solving

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimization

- Code splitting with Vite
- Lazy loading of components
- Optimized bundle size with Tailwind CSS
- Responsive images and assets

## Accessibility

- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader friendly
- Proper semantic HTML

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue on the repository or contact the development team.

## Roadmap

- [ ] User authentication and profiles
- [ ] Resume version history
- [ ] Job board integration
- [ ] AI-powered skill recommendations
- [ ] Mobile app version
- [ ] Real-time collaboration features
- [ ] Advanced analytics dashboard

## Changelog

### v1.0.0
- Initial release
- Resume upload and analysis
- Job description matching
- PDF report generation
- Responsive UI design
#   A T S - R E S U M E - F R O N T  
 