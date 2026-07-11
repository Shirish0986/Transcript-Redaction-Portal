#!/bin/bash

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🚀 Transcript Redaction Portal Setup${NC}\n"

# Check Python
echo -e "${YELLOW}Checking Python installation...${NC}"
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 not found. Please install Python 3.8+${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Python 3 found${NC}"

# Check Node
echo -e "${YELLOW}Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Please install Node.js 16+${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js found${NC}\n"

# Create .env file
echo -e "${YELLOW}Setting up environment variables...${NC}"
if [ -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file already exists. Skipping...${NC}"
else
    cp .env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
    echo -e "${YELLOW}⚠️  IMPORTANT: Edit .env and add your ANTHROPIC_API_KEY${NC}\n"
fi

# Create Python virtual environment
echo -e "${YELLOW}Creating Python virtual environment...${NC}"
python3 -m venv venv
source venv/bin/activate
echo -e "${GREEN}✓ Virtual environment created${NC}\n"

# Install Python dependencies
echo -e "${YELLOW}Installing Python dependencies...${NC}"
pip install -r requirements.txt
echo -e "${GREEN}✓ Python dependencies installed${NC}\n"

# Install Node dependencies
echo -e "${YELLOW}Installing Node.js dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Node dependencies installed${NC}\n"

# Setup React structure
echo -e "${YELLOW}Setting up React project structure...${NC}"
mkdir -p src public

# Create src/App.jsx
cp frontend.jsx src/App.jsx 2>/dev/null || echo "frontend.jsx not found"

# Create src/App.css
cp App.css src/App.css 2>/dev/null || echo "App.css not found"

# Create src/index.js
cat > src/index.js << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
EOF

# Create public/index.html
cat > public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="AI-powered transcript redaction portal" />
    <title>Transcript Redaction Portal</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
EOF

echo -e "${GREEN}✓ React project structure created${NC}\n"

# Display next steps
echo -e "${GREEN}✅ Setup Complete!${NC}\n"
echo -e "${YELLOW}Next Steps:${NC}"
echo -e "1. Edit .env file and add your ANTHROPIC_API_KEY:"
echo -e "   ${YELLOW}nano .env${NC}"
echo -e "\n2. Start the Flask backend (in Terminal 1):"
echo -e "   ${YELLOW}source venv/bin/activate${NC}"
echo -e "   ${YELLOW}python app.py${NC}"
echo -e "\n3. Start the React frontend (in Terminal 2):"
echo -e "   ${YELLOW}npm start${NC}"
echo -e "\n4. Open http://localhost:3000 in your browser\n"
echo -e "${YELLOW}Test with the sample transcript:${NC}"
echo -e "   Upload ${YELLOW}sample_transcript.txt${NC} to test the system\n"
