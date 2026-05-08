from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
from groq import Groq
from dotenv import load_dotenv
import os
import io

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    return "\n".join(page.extract_text() for page in reader.pages)

@app.post("/analyze")
async def analyze_resume(file: UploadFile = File(...)):
    contents = await file.read()
    text = extract_text_from_pdf(contents)

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": f"""Analyze this resume and provide:
1. Overall score (out of 100)
2. Top 3 strengths
3. Top 3 areas for improvement
4. Top Role Matches
5. One-paragraph summary

Resume:
{text}"""
            }
        ]
    )
    return {"analysis": response.choices[0].message.content}

@app.get("/")
def root():
    return {"message": "AI Resume Analyzer API is running"}