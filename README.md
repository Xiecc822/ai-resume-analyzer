# AI Resume Analyzer

An AI-powered resume analyzer built with FastAPI and React. Upload your resume PDF and get instant feedback including an overall score, strengths, areas for improvement, role matches, and a summary.

## Tech Stack

- **Backend**: Python, FastAPI, Groq API (LLaMA 3.3 70B)
- **Frontend**: React, Vite
- **PDF Parsing**: pypdf

## Features

- Upload resume as PDF
- AI-generated overall score (0-100)
- Top 3 strengths
- Top 3 areas for improvement
- Recommended job roles
- One-paragraph summary

## Getting Started

### 1. Clone the repo
git clone https://github.com/Xiecc822/ai-resume-analyzer.git
cd ai-resume-analyzer

### 2. Backend setup
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload

### 3. Frontend setup
cd frontend
npm install
npm run dev

### 4. Environment variables
Create a .env file in the root directory and add:
GROQ_API_KEY=your_groq_api_key_here

## API Endpoints

- GET / — Health check
- POST /analyze — Upload PDF and get AI analysis