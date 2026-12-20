import csv
import io
import json
import os
import cloudinary
import cloudinary.uploader
import secrets
import uuid
from pathlib import Path
from typing import Optional
import base64
import hashlib
import hmac
import time
from dotenv import load_dotenv
from fastapi import (
    Depends,
    FastAPI,
    File,
    Form,
    Header,
    HTTPException,
    Request,
    UploadFile,
)
from fastapi.responses import FileResponse, HTMLResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session

from .database import Base, SessionLocal, engine, get_db
from .models import FormConfig, Registration
from .schemas import FormConfigSchema, LoginRequest

load_dotenv()
CLOUDINARY_ENABLED = all([
    os.getenv("CLOUDINARY_CLOUD_NAME"),
    os.getenv("CLOUDINARY_API_KEY"),
    os.getenv("CLOUDINARY_API_SECRET"),
])

if CLOUDINARY_ENABLED:
    cloudinary.config(
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
        api_key=os.getenv("CLOUDINARY_API_KEY"),
        api_secret=os.getenv("CLOUDINARY_API_SECRET"),
        secure=True,
    )

def resolve_screenshot_url(stored_ref: str) -> str:
    if stored_ref.startswith("http://") or stored_ref.startswith("https://"):
        return stored_ref
    return f"/uploads/{stored_ref}"

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"
DIST_DIR = BASE_DIR / "dist"
UPLOAD_DIR.mkdir(exist_ok=True)
DIST_DIR.mkdir(exist_ok=True)

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "gita2026admin")
# Simple in-memory session tokens (reset on restart)
VALID_TOKENS = set()

Base.metadata.create_all(bind=engine)

DEFAULT_FIELDS = [
    {
        "id": "student_name",
        "label": "Student Name",
        "type": "text",
        "required": True,
        "placeholder": "Enter full name",
        "options": [],
    },
    {
        "id": "school_name",
        "label": "School Name",
        "type": "text",
        "required": True,
        "placeholder": "Enter school name",
        "options": [],
    },
    {
        "id": "student_class",
        "label": "Class",
        "type": "select",
        "required": True,
        "placeholder": "Select class",
        "options": [f"Class {i}" for i in range(1, 13)],
    },
    {
        "id": "exam_language",
        "label": "Language for Exam / Essay",
        "type": "select",
        "required": True,
        "placeholder": "Select language",
        "options": ["Hindi", "English", "Odia"],
    },
    {
        "id": "parent_name",
        "label": "Father's / Mother's Name",
        "type": "text",
        "required": True,
        "placeholder": "Enter parent's name",
        "options": [],
    },
    {
        "id": "phone",
        "label": "Phone Number",
        "type": "tel",
        "required": True,
        "placeholder": "10-digit mobile number",
        "options": [],
    },
    {
        "id": "address",
        "label": "Address",
        "type": "textarea",
        "required": True,
        "placeholder": "Full residential address",
        "options": [],
    },
    {
        "id": "remarks",
        "label": "Any Comments, Remarks, or Questions",
        "type": "textarea",
        "required": False,
        "placeholder": "Optional — share any questions, notes, or remarks",
        "options": [],
    },
]


def seed_default_config():
    db = SessionLocal()
    try:
        config = db.query(FormConfig).first()
        if not config:
            config = FormConfig(
                heading="Gita Olympiad 2026 Registration",
                subheading="Register now for the Gita Olympiad exam & essay competition. Pay ₹250 via UPI and upload the payment screenshot below.",
                fee_amount=250,
                upi_id="9861828508@ybl",
                fields=DEFAULT_FIELDS,
            )
            db.add(config)
            db.commit()
        else:
            existing_ids = {f.get("id") for f in (config.fields or [])}
            if "remarks" not in existing_ids:
                config.fields = [
                    *(config.fields or []),
                    {
                        "id": "remarks",
                        "label": "Any Comments, Remarks, or Questions",
                        "type": "textarea",
                        "required": False,
                        "placeholder": "Optional — share any questions, notes, or remarks",
                        "options": [],
                    },
                ]
                db.commit()
    finally:
        db.close()


seed_default_config()

app = FastAPI(title="Gita Olympiad Portal")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploads for payment screenshot viewing
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

# Mount built React assets if present
assets_dir = DIST_DIR / "assets"
if assets_dir.exists():
    app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

templates = Jinja2Templates(directory=str(DIST_DIR))

ADMIN_SECRET = os.getenv("ADMIN_SECRET", ADMIN_PASSWORD)
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days


def create_admin_token() -> str:
    exp = int(time.time()) + TOKEN_TTL_SECONDS
    payload = base64.urlsafe_b64encode(f"admin:{exp}".encode()).decode()
    sig = hmac.new(ADMIN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def verify_admin(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = authorization.replace("Bearer ", "").strip()
    try:
        payload, sig = token.split(".", 1)
        expected = hmac.new(ADMIN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            raise HTTPException(status_code=401, detail="Invalid token")
        decoded = base64.urlsafe_b64decode(payload.encode()).decode()
        role, exp_str = decoded.split(":", 1)
        if role != "admin" or int(exp_str) < int(time.time()):
            raise HTTPException(status_code=401, detail="Token expired")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")
    return True

@app.get("/api/form-config")
def get_form_config(db: Session = Depends(get_db)):
    config = db.query(FormConfig).first()
    return {
        "heading": config.heading,
        "subheading": config.subheading,
        "fee_amount": config.fee_amount,
        "upi_id": config.upi_id,
        "fields": config.fields,
    }


@app.post("/api/admin/login")
def admin_login(payload: LoginRequest):
    if payload.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Incorrect admin password")
    return {"token": create_admin_token()}

@app.put("/api/form-config")
def update_form_config(
    payload: FormConfigSchema,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin),
):
    config = db.query(FormConfig).first()
    config.heading = payload.heading
    config.subheading = payload.subheading
    config.fee_amount = payload.fee_amount
    config.upi_id = payload.upi_id
    config.fields = [f.model_dump() for f in payload.fields]
    db.commit()
    db.refresh(config)
    return {"status": "updated"}

@app.post("/api/register")
async def register_student(
    form_data: str = Form(...),
    screenshot: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    try:
        parsed_data = json.loads(form_data)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid form data JSON")

    allowed_ext = {".jpg", ".jpeg", ".png", ".webp"}
    ext = Path(screenshot.filename).suffix.lower()
    if ext not in allowed_ext:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG, or WEBP payment screenshots are allowed.",
        )

    contents = await screenshot.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be under 5MB.")

    if CLOUDINARY_ENABLED:
        try:
            upload_result = cloudinary.uploader.upload(
                io.BytesIO(contents),
                folder="gita_olympiad_receipts",
                public_id=uuid.uuid4().hex,
                resource_type="image",
            )
            stored_ref = upload_result["secure_url"]
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Image upload failed: {str(e)}")
    else:
        filename = f"{uuid.uuid4().hex}{ext}"
        with open(UPLOAD_DIR / filename, "wb") as f:
            f.write(contents)
        stored_ref = filename

    reg = Registration(data=parsed_data, screenshot_filename=stored_ref)
    db.add(reg)
    db.commit()
    db.refresh(reg)

    return {"status": "success", "id": reg.id}


@app.get("/api/admin/registrations")
def list_registrations(
    db: Session = Depends(get_db), _: bool = Depends(verify_admin)
):
    rows = db.query(Registration).order_by(Registration.id.desc()).all()
    return [
        {
            "id": r.id,
            "submitted_at": r.submitted_at.strftime("%Y-%m-%d %H:%M:%S"),
            "data": r.data,
            "screenshot_url": resolve_screenshot_url(r.screenshot_filename),
        }
        for r in rows
    ]


@app.delete("/api/admin/registrations/{reg_id}")
def delete_registration(
    reg_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(verify_admin),
):
    reg = db.query(Registration).filter(Registration.id == reg_id).first()
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")

    if reg.screenshot_filename.startswith(("http://", "https://")):
        if CLOUDINARY_ENABLED:
            public_id = f"gita_olympiad_receipts/{Path(reg.screenshot_filename).stem}"
            cloudinary.uploader.destroy(public_id, resource_type="image")
    else:
        file_path = UPLOAD_DIR / reg.screenshot_filename
        if file_path.exists():
            file_path.unlink()

    db.delete(reg)
    db.commit()
    return {"status": "deleted"}


@app.get("/api/admin/export")
def export_csv(
    db: Session = Depends(get_db), _: bool = Depends(verify_admin)
):
    config = db.query(FormConfig).first()
    fields = config.fields
    rows = db.query(Registration).order_by(Registration.id.desc()).all()

    output = io.StringIO()
    writer = csv.writer(output)

    headers = ["ID", "Submitted At"] + [f["label"] for f in fields] + ["Screenshot URL"]
    writer.writerow(headers)

    for r in rows:
        row = [r.id, r.submitted_at.strftime("%Y-%m-%d %H:%M:%S")]
        for f in fields:
            row.append(r.data.get(f["id"], ""))
        row.append(resolve_screenshot_url(r.screenshot_filename))
        writer.writerow(row)

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=gita_olympiad_registrations.csv"},
    )
    
# Catch-all route serving built React app via Jinja2
# Serve files from dist/ (like krishna-arjuna.jpg, krishna-logo.gif) or fallback to index.html
@app.get("/{full_path:path}", response_class=HTMLResponse)
async def serve_react_app(request: Request, full_path: str):
    candidate = (DIST_DIR / full_path).resolve()
    if full_path and candidate.is_file() and str(candidate).startswith(str(DIST_DIR.resolve())):
        return FileResponse(candidate)

    index_file = DIST_DIR / "index.html"
    if not index_file.exists():
        return HTMLResponse(
            "<h2>Frontend not built yet.</h2><p>Run <code>npm run build</code> inside <code>frontend/</code>.</p>",
            status_code=200,
        )
    return templates.TemplateResponse("index.html", {"request": request})