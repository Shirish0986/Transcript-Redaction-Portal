# ⚡ Quick Start Guide

Get the Transcript Redaction Portal running in **5 minutes**.

---

## Step 1: Get Your API Key

1. Go to [console.anthropic.com](https://console.anthropic.com/)
2. Sign in or create an account
3. Navigate to **API Keys**
4. Create a new API key
5. Copy it (you'll use it in Step 3)

---

## Step 2: Clone/Download the Project

```bash
git clone https://github.com/yourusername/transcript-redaction-portal.git
cd transcript-redaction-portal
```

Or download as ZIP and extract.

---

## Step 3: Create .env File

```bash
cp .env.example .env
```

Then edit `.env` and add your API key:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxx
FLASK_ENV=development
```

---

## Step 4: Run Setup (Mac/Linux)

```bash
chmod +x setup.sh
./setup.sh
```

### Manual Setup (Windows or if setup.sh fails)

**Terminal 1 - Backend Setup:**
```bash
# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run Flask
python app.py
```

**Terminal 2 - Frontend Setup:**
```bash
npm install
npm start
```

---

## Step 5: Open in Browser

Your browser should automatically open to:
```
http://localhost:3000
```

If not, manually visit it.

---

## Step 6: Test It!

1. Download the sample transcript:
   ```bash
   cat sample_transcript.txt
   ```

2. Upload it through the web portal

3. Review the:
   - ✅ Redacted transcript
   - ✅ Summary
   - ✅ Key points
   - ✅ Audit log

---

## Troubleshooting

### Error: "ANTHROPIC_API_KEY not found"

**Fix:** Make sure `.env` file exists in the root directory with your API key.

```bash
ls -la .env  # Should show .env file
cat .env     # Should show your key
```

### Error: "Port 5000 already in use"

**Fix:** Change Flask port in `app.py`:
```python
if __name__ == '__main__':
    app.run(debug=True, port=5001)  # Changed to 5001
```

### Error: "Cannot find module" (React)

**Fix:** Reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Frontend can't connect to backend

**Fix:** Make sure both are running:
- Flask: `http://localhost:5000` ✅
- React: `http://localhost:3000` ✅

---

## File Upload Tips

✅ **Supported:**
- `.txt` files (plain text)
- `.pdf` files (most PDFs)
- `.docx` files (Word documents)

❌ **Max file size:** 10MB

✅ **What gets redacted:**
- Names (people, companies)
- Emails
- Phone numbers
- Addresses
- Financial figures
- Legal information

---

## Next Steps

1. **Review the full README.md** for detailed docs
2. **Check app.py** to understand the backend
3. **Check frontend.jsx** to understand the UI
4. **Deploy to production** (see README.md for guides)
5. **Submit to GitHub** for the assignment

---

## File Structure

After setup, your folder should look like:

```
transcript-redaction-portal/
├── app.py                 ← Flask backend
├── frontend.jsx          ← React component
├── App.css               ← Styling
├── package.json         ← Node config
├── requirements.txt     ← Python packages
├── .env                 ← Your API key (SECRET!)
├── README.md            ← Full documentation
├── QUICKSTART.md        ← This file
├── sample_transcript.txt ← Test file
├── venv/                ← Python environment
├── node_modules/        ← Node packages
├── src/                 ← React source (created)
│   ├── App.jsx
│   ├── App.css
│   └── index.js
├── public/              ← React public (created)
│   └── index.html
└── uploads/             ← Temp files (auto-created)
```

---

## Common Commands

```bash
# Start backend
source venv/bin/activate
python app.py

# Start frontend
npm start

# Stop services
Ctrl+C

# Deactivate Python environment
deactivate

# Check if ports are in use
lsof -i :5000  # Flask
lsof -i :3000  # React
```

---

## Testing Checklist

- [ ] .env file created with API key
- [ ] Flask running on port 5000
- [ ] React running on port 3000
- [ ] Browser opens to localhost:3000
- [ ] Can select a file
- [ ] Sample transcript uploads successfully
- [ ] Redacted version appears
- [ ] Summary and key points show
- [ ] Audit log displays redactions
- [ ] Can download redacted file

---

## Getting Help

1. **Check README.md** for detailed docs
2. **Check Flask logs** - error messages in terminal
3. **Check Browser console** - F12 → Console tab
4. **Review .env** - is API key correct?
5. **Test API directly:**
   ```bash
   curl http://localhost:5000/api/health
   # Should return: {"status":"healthy"}
   ```

---

## Ready to Deploy?

See **README.md** section "Deployment" for:
- ✅ Heroku (Backend)
- ✅ Vercel (Frontend)
- ✅ AWS (Production)
- ✅ Docker containerization

---

**You're all set! Happy coding! 🚀**
