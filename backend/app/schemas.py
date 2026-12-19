from typing import List, Optional, Any, Dict
from pydantic import BaseModel


class FormField(BaseModel):
    id: str
    label: str
    type: str  # text, tel, number, textarea, select
    required: bool = True
    placeholder: Optional[str] = ""
    options: Optional[List[str]] = []


class FormConfigSchema(BaseModel):
    heading: str
    subheading: str
    fee_amount: int
    upi_id: str
    fields: List[FormField]


class LoginRequest(BaseModel):
    password: str


class RegistrationOut(BaseModel):
    id: int
    submitted_at: str
    data: Dict[str, Any]
    screenshot_url: str