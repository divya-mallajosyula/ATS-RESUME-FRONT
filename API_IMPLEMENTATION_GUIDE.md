# API Implementation Guide

This document provides guidance on implementing the backend API for Skill Match Navigator.

## Backend Requirements

### Technology Stack (Recommended)
- **Framework**: Node.js/Express, Python/FastAPI, or Java/Spring Boot
- **Database**: MongoDB or PostgreSQL for storing analyses and statistics
- **Authentication**: JWT for user authentication (optional)
- **File Processing**: PDF parsing library (pdfparse, PyPDF2, etc.)

## Endpoint Implementation Details

### 1. POST /api/upload-resume

**Purpose**: Handle PDF file upload and extract text/skills

**Implementation Steps**:
1. Accept multipart form data with PDF file
2. Validate file type and size (max 5MB)
3. Parse PDF to extract text
4. Use NLP or regex to extract skills from text
5. Save resume data to database
6. Return extracted information

**Validation**:
- File type must be PDF
- File size < 5MB
- Extracted text length > 100 characters

**Response**: Contains extracted text and detected skills

### 2. POST /api/analyze-match

**Purpose**: Compare resume skills against job description requirements

**Implementation Steps**:
1. Accept resume skills array and job description
2. Extract skills from job description using same NLP/regex engine
3. Calculate match percentage: (matched_skills / total_jd_skills) * 100
4. Identify matched and missing skills
5. Save analysis result to database
6. Return analysis with unique ID for future reference

**Skill Matching Strategy**:
- Use fuzzy matching for similar skill names
- Case-insensitive comparison
- Support common variations (e.g., "JS" = "JavaScript")

**Response**: Contains match score, matched skills, missing skills

### 3. GET /api/analysis-history

**Purpose**: Retrieve paginated list of user's analyses

**Implementation Steps**:
1. Extract pagination parameters (page, limit)
2. Query database with pagination
3. Calculate total count
4. Return paginated results with metadata

**Pagination**:
- Default page: 1
- Default limit: 10
- Maximum limit: 100

**Response**: Array of analyses with pagination info

### 4. GET /api/analysis/:id

**Purpose**: Retrieve specific analysis by ID

**Implementation Steps**:
1. Validate ID format
2. Query database for analysis
3. Return analysis or 404 error

**Response**: Single analysis object

### 5. DELETE /api/analysis/:id

**Purpose**: Delete specific analysis

**Implementation Steps**:
1. Validate ID format
2. Delete from database
3. Return success message

**Response**: Confirmation message

### 6. GET /api/statistics

**Purpose**: Return aggregated statistics

**Implementation Steps**:
1. Calculate total number of analyses
2. Calculate average match score
3. Identify most commonly missing skills
4. Identify top matched skills
5. Cache results (update every hour)

**Response**: Statistics object with aggregated data

### 7. GET /health

**Purpose**: Health check for deployment monitoring

**Implementation Steps**:
1. Check database connection
2. Return status and timestamp

**Response**: Simple status object

## Database Schema

### Analyses Collection/Table
```
{
  id: String (UUID),
  resumeId: String (foreign key),
  score: Number (0-100),
  matchedSkills: [String],
  missingSkills: [String],
  jdSkills: [String],
  jobDescription: String,
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### Resumes Collection/Table
```
{
  id: String (UUID),
  fileName: String,
  extractedText: String,
  skills: [String],
  uploadedAt: DateTime,
  userId: String (optional)
}
```

## Skills Database

Maintain a comprehensive skills database including:
- Programming Languages
- Frontend Frameworks
- Backend Frameworks
- Cloud Platforms
- Databases
- DevOps/Tools
- Soft Skills

## Security Considerations

1. **File Upload**:
   - Validate file types strictly
   - Scan uploaded files for malware
   - Store files securely (encrypted storage)
   - Implement rate limiting

2. **API Security**:
   - Use CORS appropriately
   - Implement rate limiting per IP/user
   - Add request validation middleware
   - Use HTTPS only in production

3. **Data Protection**:
   - Encrypt sensitive data at rest
   - Implement proper authentication/authorization
   - Regular security audits
   - GDPR compliance for data storage

## Performance Optimization

1. **Caching**:
   - Cache statistics (TTL: 1 hour)
   - Cache common skill lists

2. **Database**:
   - Index on createdAt for sorting
   - Index on userId for filtering
   - Implement pagination for large result sets

3. **File Processing**:
   - Use async processing for PDF parsing
   - Implement background jobs for heavy processing
   - Set reasonable timeouts

## Testing

### Unit Tests
- Skill extraction accuracy
- Score calculation
- Pagination logic

### Integration Tests
- File upload workflow
- Analysis creation and retrieval
- Statistics calculation

### Load Tests
- Concurrent file uploads
- Large result set pagination
- API response times

## Deployment

### Environment Variables
```
NODE_ENV=production
DATABASE_URL=your-database-url
API_PORT=5000
MAX_FILE_SIZE=5242880 (5MB in bytes)
```

### Docker Setup (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## Example Implementation (Node.js/Express)

```javascript
const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { v4: uuidv4 } = require('uuid');

const app = express();
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

app.post('/api/upload-resume', upload.single('resume'), async (req, res) => {
  try {
    const pdfData = await pdfParse(req.file.buffer);
    const skills = extractSkills(pdfData.text);
    
    const resume = {
      id: uuidv4(),
      fileName: req.file.originalname,
      extractedText: pdfData.text,
      skills: skills,
      uploadedAt: new Date()
    };
    
    await db.resumes.insert(resume);
    res.json({ success: true, data: resume });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});
```

## Monitoring

- Set up error logging (Sentry, LogRocket)
- Monitor API response times
- Track database query performance
- Set up alerts for failures

## Future Enhancements

- Machine learning-based skill matching
- Resume template parsing
- ATS system integration
- Real-time notifications
- Multi-language support
