from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from ml_models import ClinicalBERTAnalysis, SymptomAnalysis, VoiceIntentAnalysis, NutritionAnalysis

app = FastAPI(title="Suraksha AI Backend", description="Powered by PubMedBERT (Microsoft Research) & BioBERT Models")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Models
report_model = ClinicalBERTAnalysis()
symptom_model = SymptomAnalysis()
voice_model = VoiceIntentAnalysis()
nutrition_model = NutritionAnalysis()

# Models for Request/Response
class SymptomRequest(BaseModel):
    description: str
    age: int
    weight: int
    manual_symptoms: List[str]

class ChatMessage(BaseModel):
    role: str
    text: str

class VoiceRequest(BaseModel):
    text: str
    lang: str
    history: List[ChatMessage] = []

class ReportRequest(BaseModel):
    text: str

class NutritionRequest(BaseModel):
    query: str

@app.get("/")
async def root():
    return {"message": "Suraksha AI Backend is Running", "engine": "PubMedBERT-v1"}

@app.post("/analyze-report")
async def analyze_report(file: UploadFile = File(...)):
    """
    Analyzes an uploaded medical report image or text using EasyOCR and ML Models.
    """
    try:
        content = await file.read()
        result = report_model.analyze_report(content, file.filename, file.content_type)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/assess-health")
async def assess_health(req: SymptomRequest):
    """
    Classifies symptoms and assesses risk levels using Qwen-0.5B Generative Engine.
    """
    category, risk, summary_text = symptom_model.classify(
        req.description, 
        req.age, 
        req.weight, 
        req.manual_symptoms
    )
    return {
        "category": category,
        "risk_level": risk,
        "summary": summary_text
    }

@app.post("/voice-intent")
async def voice_intent(req: VoiceRequest):
    """
    Analyzes voice transcript for intent recognition with contextual memory array.
    """
    history_dicts = [{"role": msg.role, "content": msg.text} for msg in req.history]
    text, response_lang = voice_model.understand(req.text, req.lang, history_dicts)
    return {
        "text": text,
        "language": response_lang
    }

@app.post("/ask-nutrition")
async def ask_nutrition(req: NutritionRequest):
    """
    Generates dynamic dietary advice using the Qwen-0.5B Engine.
    """
    advice = nutrition_model.get_advice(req.query)
    return {
        "advice": advice
    }

@app.get("/tts")
async def get_tts(text: str, lang: str = "ta"):
    """
    Streams generated MP3 audio directly to bypass frontend CORS blocks.
    """
    try:
        from gtts import gTTS
        import io
        mp3_fp = io.BytesIO()
        tts = gTTS(text=text, lang=lang, slow=False)
        tts.write_to_fp(mp3_fp)
        mp3_fp.seek(0)
        return StreamingResponse(mp3_fp, media_type="audio/mpeg")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
