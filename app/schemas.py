from pydantic import BaseModel
from typing import Optional, Dict, Any

class GreetingContent(BaseModel):
    recipient_name: str
    sender_name: str
    message: str
    theme: str
    # CAMPOS NUEVOS PARA ANIVERSARIO (Opcionales para no romper los otros tipos)
    since_date: Optional[str] = None
    bg_config: Optional[Dict[str, Any]] = None

class GreetingCreate(BaseModel):
    type: str
    content: GreetingContent

class GreetingResponse(BaseModel):
    code: str
    url: str
    expires_in_days: int = 15