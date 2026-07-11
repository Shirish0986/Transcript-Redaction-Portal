import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
# import anthropic
import google.generativeai as genai
from pathlib import Path
import PyPDF2
from docx import Document

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'txt', 'pdf', 'docx'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# Initialize Google Gemini client
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    try:
        model = genai.GenerativeModel("gemini-3.5-flash")
        GEMINI_CONFIGURED = True
    except Exception:
        model = None
        GEMINI_CONFIGURED = False
else:
    model = None
    GEMINI_CONFIGURED = False

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_text_from_file(file_path):
    """Extract text from TXT, PDF, or DOCX files"""
    file_ext = Path(file_path).suffix.lower()
    
    try:
        if file_ext == '.txt':
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        
        elif file_ext == '.pdf':
            text = []
            with open(file_path, 'rb') as f:
                pdf_reader = PyPDF2.PdfReader(f)
                for page in pdf_reader.pages:
                    text.append(page.extract_text())
            return '\n'.join(text)
        
        elif file_ext == '.docx':
            doc = Document(file_path)
            return '\n'.join([para.text for para in doc.paragraphs])
    
    except Exception as e:
        raise ValueError(f"Error processing file: {str(e)}")

def redact_transcript(transcript_text):
    """Use Google Gemini to redact PII and generate summary/key points"""
    
    redaction_prompt = f"""You are a redaction expert. Analyze this transcript and:

1. REDACT all PII (names, emails, phone numbers, addresses, financial figures, company names, legal details)
2. Replace each with labeled placeholders: [PERSON_NAME], [EMAIL_ADDRESS], [PHONE_NUMBER], [PHYSICAL_ADDRESS], [FINANCIAL_FIGURE], [COMPANY_NAME], [LEGAL_COUNSEL]
3. PRESERVE all speaker labels and dialogue order
4. GENERATE a 150-250 word summary of the call
5. EXTRACT 5-10 key points as a bullet list
6. CREATE an audit log showing what was redacted and why

Return response as JSON with these keys:
- "redacted_transcript": the cleaned transcript
- "summary": the call summary
- "key_points": list of key points
- "audit_log": list of redaction entries with format {{"original": "...", "placeholder": "...", "type": "...", "reason": "..."}}

TRANSCRIPT:
{transcript_text}

Return ONLY valid JSON, no markdown formatting."""

    if not GEMINI_CONFIGURED:
        return {"success": False, "error": "GEMINI_API_KEY not configured. See .env.example"}

    try:
        # message = client.messages.create(
        #     model="claude-opus-4-6",
        #     max_tokens=4000,
        #     messages=[
        #         {"role": "user", "content": redaction_prompt}
        #     ]
        # )
        
        # # Extract JSON from response
        # response_text = message.content[0].text
        
        response = model.generate_content(redaction_prompt)
        response_text = response.text
        
        # Handle potential markdown code blocks
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]
        
        result = json.loads(response_text.strip())
        
        return {
            "success": True,
            "redacted_transcript": result.get("redacted_transcript", ""),
            "summary": result.get("summary", ""),
            "key_points": result.get("key_points", []),
            "audit_log": result.get("audit_log", [])
        }
    
    except json.JSONDecodeError as e:
        return {
            "success": False,
            "error": f"Failed to parse redaction response: {str(e)}"
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Redaction failed: {str(e)}"
        }

@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handle file upload and redaction"""
    
    # Check if file is present
    if 'file' not in request.files:
        return jsonify({"success": False, "error": "No file uploaded"}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({"success": False, "error": "No file selected"}), 400
    
    if not allowed_file(file.filename):
        return jsonify({
            "success": False, 
            "error": "Unsupported file type. Please upload TXT, PDF, or DOCX files."
        }), 400
    
    try:
        # Save uploaded file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Extract text from file
        transcript_text = extract_text_from_file(filepath)
        
        if len(transcript_text.strip()) == 0:
            os.remove(filepath)
            return jsonify({
                "success": False,
                "error": "Uploaded file is empty"
            }), 400
        
        # Redact transcript using Google Gemini
        redaction_result = redact_transcript(transcript_text)
        
        # Delete temporary file (security: don't store raw transcripts)
        os.remove(filepath)
        
        if redaction_result["success"]:
            return jsonify(redaction_result), 200
        else:
            return jsonify(redaction_result), 500
    
    except Exception as e:
        # Clean up temp file on error
        if os.path.exists(filepath):
            os.remove(filepath)
        
        return jsonify({
            "success": False,
            "error": f"Processing failed: {str(e)}"
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy"}), 200

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
