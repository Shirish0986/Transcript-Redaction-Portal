# 📄 Transcript Redaction Portal

An AI-powered web application that automatically removes personally identifiable information (PII) and sensitive data from call transcripts. Built as an intern assignment for GrowthPal.

## 🎯 Overview

The Transcript Redaction Portal automates the process of redacting sensitive information from recorded call transcripts before distribution. It uses Google Gemini to detect and replace PII with labeled placeholders, generate concise summaries, extract key points, and provide an audit log of all redactions.

### Key Features

- ✅ **Automatic PII Detection & Redaction** - Removes names, emails, phone numbers, addresses, financial figures, and legal information
- ✅ **Multiple File Formats** - Supports TXT, PDF, and DOCX files
- ✅ **AI-Generated Summaries** - Creates 150-250 word summaries of calls
- ✅ **Key Points Extraction** - Automatically extracts 5-10 key points
- ✅ **Audit Log** - Shows what was redacted and why
- ✅ **Secure Processing** - No PII stored; files deleted after processing
- ✅ **Clean UI** - Intuitive interface with tabbed results view

---

## 📋 Redaction Types

The system redacts the following information:

| Type | Example | Replacement |
|------|---------|-------------|
| **Names** | Priya Mehta, Rajesh Iyer | `[PERSON_NAME]` |
| **Emails** | priya.mehta@company.com | `[EMAIL_ADDRESS]` |
| **Phone Numbers** | +91 98204 37761 | `[PHONE_NUMBER]` |
| **Company Names** | NovaTech Solutions | `[COMPANY_NAME]` |
| **Addresses** | Plot 42, Mumbai 400093 | `[PHYSICAL_ADDRESS]` |
| **Financial Figures** | ₹184 crores, 30% growth | `[FINANCIAL_FIGURE]` |
| **Legal Info** | Neha Sharma at K&A Law | `[LEGAL_COUNSEL]` |

---

## 🏗️ Architecture

### Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | React 18 | Modern, component-based UI framework |
| **Backend** | Flask 3.0 | Lightweight, perfect for API-driven apps |
| **AI/Redaction** | Google Gemini | Superior PII detection using LLM; handles context |
| **File Processing** | PyPDF2, python-docx | Robust parsing for multiple file types |
| **Styling** | CSS3 | Responsive, accessible design |

### Redaction Strategy: Hybrid LLM Approach

**Why Google Gemini instead of rule-based or NER?**

- ✅ **Context-aware** - Understands names in context (e.g., "John Smith" vs "Smith Technologies")
- ✅ **Multi-type detection** - Catches all PII types in one pass
- ✅ **Explanations** - Provides reasons for each redaction
- ✅ **Flexible prompting** - Adapts to domain-specific requirements
- ❌ Regex alone misses contextual information
- ❌ NER models require training data and fine-tuning

### System Flow

```
User Upload
  ↓
File Validation (type, size)
  ↓
Text Extraction (TXT/PDF/DOCX)
  ↓
Google Gemini (Redaction + Summary + Key Points)
  ↓
JSON Parsing & Audit Log Generation
  ↓
Results Display (Frontend Tabs)
  ↓
File Cleanup (Security)
```

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.8+ (with pip)
- **Node.js** 16+ (with npm)
- **Google Gemini API Key** - See the Google Generative AI docs: https://developers.generativeai.google/
- **Git** (optional, for version control)

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/transcript-redaction-portal.git
cd transcript-redaction-portal
```

### Step 2: Set Up Environment Variables

Copy `.env.example` to `.env` and add your API key:

```bash
cp .env.example .env
```

Edit `.env`:
```
GEMINI_API_KEY=your_gemini_api_key_here
FLASK_ENV=development
```

⚠️ **IMPORTANT**: Never commit `.env` to Git. It's in `.gitignore` for security.

### Step 3: Backend Setup

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Step 4: Frontend Setup

```bash
# Install Node dependencies
npm install

# Create React app wrapper (if not already in a React project)
# Move App.jsx and App.css to src/ folder
mkdir -p src
cp frontend.jsx src/App.jsx
cp App.css src/App.css

# Create index.js if it doesn't exist
echo "import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);" > src/index.js

# Create public/index.html
mkdir -p public
echo '<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Transcript Redaction Portal</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>' > public/index.html
```

### Step 5: Run the Application

**Terminal 1 - Backend (Flask):**

```bash
python app.py
# Server runs at http://localhost:5000
```

**Terminal 2 - Frontend (React):**

```bash
npm start
# App opens at http://localhost:3000
```

---

## 📖 Usage Guide

### 1. Upload a Transcript

- Click "Click to select or drag & drop" 
- Choose a `.txt`, `.pdf`, or `.docx` file
- Click "Upload & Process"

### 2. Wait for Processing

The portal will:
1. Extract text from the file
2. Send to Google Gemini for redaction
3. Generate summary and key points
4. Create audit log

### 3. Review Results

Access results via tabs:
- **Redacted Transcript** - Download cleaned version
- **Summary** - 150-250 word overview
- **Key Points** - 5-10 important takeaways
- **Audit Log** - See all redactions with reasons

### Example Input/Output

**Input (Raw Transcript):**
```
Analyst: Hi Rajesh, I'm Priya Mehta from Meridian Capital.
Reach me at priya.mehta@meridian-cap.com or +91 98204 37761.

CFO: I'm Rajesh Iyer at NovaTech Solutions, 
Plot 42 Mumbai 400093.
Revenue for FY24 was ₹184 crores.
```

**Output (Redacted):**
```
Analyst: Hi [PERSON_NAME], I'm [PERSON_NAME] from [COMPANY_NAME].
Reach me at [EMAIL_ADDRESS] or [PHONE_NUMBER].

CFO: I'm [PERSON_NAME] at [COMPANY_NAME], 
[PHYSICAL_ADDRESS].
Revenue for FY24 was [FINANCIAL_FIGURE].
```

**Audit Log:**
```json
[
  {
    "original": "Priya Mehta",
    "placeholder": "[PERSON_NAME]",
    "type": "PERSON_NAME",
    "reason": "Analyst name - personally identifiable"
  },
  {
    "original": "priya.mehta@meridian-cap.com",
    "placeholder": "[EMAIL_ADDRESS]",
    "type": "EMAIL_ADDRESS",
    "reason": "Contact email - sensitive information"
  }
]
```

---

## 🔒 Security & Privacy

### Data Handling

✅ **What happens to your data:**
- Transcripts are processed in-memory by Flask
- Google Gemini receives text for analysis
- Temporary files are deleted after processing
- **No PII is stored** in databases or logs
- Results are displayed only in the browser

❌ **What we DON'T do:**
- Log raw transcripts
- Store uploaded files
- Cache sensitive information
- Send data to third parties

### Best Practices

1. **Use environment variables** for API keys (`.env` file)
2. **Never commit `.env`** to version control
3. **Use HTTPS** in production
4. **Rotate API keys** regularly
5. **Review audit logs** for accuracy

---

## 🧪 Testing

### Test with Sample Transcript

Use the provided sample transcript from the GrowthPal assignment:

```
Analyst (Priya Mehta): Good morning. I'm Priya Mehta calling from Meridian Capital Advisors.
You can reach me at priya.mehta@meridian-cap.com or +91 98204 37761.

CFO (Rajesh Iyer): Yes. I'm Rajesh Iyer, CFO at NovaTech Solutions. 
Our registered office is at Plot 42, MIDC, Andheri East, Mumbai 400093.

Analyst: Let's start with revenue. Can you walk me through FY24 performance?

CFO: Total revenue for FY24 came in at ₹184 crores, up from ₹141 crores in FY23 — roughly 30% growth.
```

### Expected Redactions

The system should detect:
- ✅ Names: Priya Mehta, Rajesh Iyer, NovaTech Solutions
- ✅ Email: priya.mehta@meridian-cap.com
- ✅ Phone: +91 98204 37761
- ✅ Address: Plot 42, MIDC, Andheri East, Mumbai 400093
- ✅ Financial: ₹184 crores, ₹141 crores, 30% growth

---

## 📦 Deployment

### Local Development
```bash
# Terminal 1: Backend
source venv/bin/activate
python app.py

# Terminal 2: Frontend
npm start
```

### Production Deployment (Example: AWS/Heroku)

**Backend (Heroku):**
```bash
# Create Procfile
echo "web: gunicorn app:app" > Procfile

# Add gunicorn to requirements.txt
echo "gunicorn==21.0.0" >> requirements.txt

# Deploy
heroku create your-app-name
  heroku config:set GEMINI_API_KEY=your_key_here
git push heroku main
```

**Frontend (Vercel):**
```bash
# Update API endpoint in frontend.jsx to production URL
# Deploy with Vercel CLI or GitHub integration
npm run build
vercel
```

---

## 🐛 Troubleshooting

### Issue: "No file uploaded" error

**Solution:** Ensure you selected a file before clicking upload.

### Issue: API Key Error

```
Error: GEMINI_API_KEY not found
```

**Solution:**
1. Create `.env` file: `cp .env.example .env`
2. Add your API key: `GEMINI_API_KEY=your_gemini_api_key_here`
3. Restart Flask server

### Issue: CORS errors in browser

**Solution:** Ensure Flask is running on `http://localhost:5000` before starting React.

### Issue: File upload fails for PDF/DOCX

**Solution:** Check file is valid:
```bash
# Test PDF extraction
python -c "import PyPDF2; PyPDF2.PdfReader('your_file.pdf')"
```

### Issue: API timeout on large files

**Solution:** Google Gemini has limits. For files >10MB:
1. Split transcripts into smaller chunks
2. Process separately
3. Combine results

---

## 📊 API Reference

### POST /api/upload

**Request:**
```bash
curl -X POST http://localhost:5000/api/upload \
  -F "file=@transcript.txt"
```

**Response (Success):**
```json
{
  "success": true,
  "redacted_transcript": "...",
  "summary": "...",
  "key_points": [...],
  "audit_log": [...]
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "File type not supported"
}
```

### GET /api/health

**Purpose:** Health check endpoint

**Response:**
```json
{
  "status": "healthy"
}
```

---

## 📝 Code Structure

```
transcript-redaction-portal/
├── app.py                 # Flask backend
├── frontend.jsx          # React component
├── App.css               # Styling
├── requirements.txt      # Python dependencies
├── package.json         # Node dependencies
├── .env.example         # Environment template
├── .gitignore           # Git ignore rules
├── README.md            # This file
├── uploads/             # Temp file storage (git-ignored)
├── venv/                # Virtual environment (git-ignored)
└── node_modules/        # Node packages (git-ignored)
```

---

## 🎯 Key Implementation Details

### 1. PII Detection Strategy

Google Gemini receives this system prompt:
```
Transform your acquisition goals into precise, data-driven mandates instantly.
Redact all PII (names, emails, phone, addresses, financial figures, company names).
Replace with labeled placeholders like [PERSON_NAME], [EMAIL_ADDRESS], etc.
```

### 2. Speaker Preservation

Original speaker labels (Analyst, CFO, etc.) are preserved:
```
Analyst: Good morning...  →  Analyst: Good morning...
CFO: Yes, thanks...       →  CFO: Yes, thanks...
```

### 3. Error Handling

Graceful error responses:
- ✅ Unsupported file types
- ✅ Empty files
- ✅ API failures
- ✅ Parsing errors

---

## 📚 References

- [Google Generative AI Documentation](https://developers.generativeai.google/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)
- [PyPDF2 Documentation](https://pypdf2.readthedocs.io/)
- [python-docx Documentation](https://python-docx.readthedocs.io/)

---

## 💡 Future Enhancements

- [ ] Add batch processing (upload multiple files)
- [ ] Export to different formats (PDF, DOCX, CSV)
- [ ] Custom redaction rules per user
- [ ] Database for transcript history
- [ ] Real-time processing progress bar
- [ ] Multi-language support
- [ ] Integration with GrowthPal platform
- [ ] Two-factor authentication
- [ ] Admin dashboard

---

## 📜 License

This project is provided as-is for the GrowthPal intern assignment.

---

## ✉️ Contact & Support

For questions about this assignment:
- Email: [your.email@growthpal.com]
- GitHub Issues: [Create an issue]

---

**Built with ❤️ for GrowthPal**
