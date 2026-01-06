from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import GreetingCreate, GreetingResponse
from app.storage import save_greeting, get_greeting
from app.utils import generate_code
import os
from datetime import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/greetings", response_model=GreetingResponse)
def create_greeting(greeting: GreetingCreate):
    code = generate_code()
    data = {
        "code": code,
        "type": greeting.type,
        "content": greeting.content.dict(),
        "created_at": datetime.utcnow().isoformat(),
        "active": True
    }
    
    if save_greeting(code, data):
        return {
            "code": code,
            "url": f"/view/{code}", # URL relativa para el frontend
            "expires_in_days": 15
        }
    raise HTTPException(status_code=500, detail="Error guardando")

@app.get("/api/greetings/{code}")
def read_greeting(code: str):
    data = get_greeting(code)
    if not data:
        raise HTTPException(status_code=404, detail="Saludo no encontrado")
    return data

# --- SERVIR FRONTEND (REACT) ---
static_dir = os.path.join(os.path.dirname(__file__), "../static")

if os.path.exists(static_dir):
    app.mount("/assets", StaticFiles(directory=os.path.join(static_dir, "assets")), name="assets")
    
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Si la ruta no es API ni archivo estático, devuelve index.html (SPA)
        if full_path.startswith("api"):
            raise HTTPException(status_code=404)
        return FileResponse(os.path.join(static_dir, "index.html"))