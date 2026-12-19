from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON
from .database import Base


class FormConfig(Base):
    __tablename__ = "form_config"

    id = Column(Integer, primary_key=True, index=True)
    heading = Column(String, nullable=False, default="Gita Olympiad 2026")
    subheading = Column(
        String,
        nullable=False,
        default="Fill in the student details below and complete the ₹250 registration fee via UPI.",
    )
    fee_amount = Column(Integer, nullable=False, default=250)
    upi_id = Column(String, nullable=False, default="9861828508@ybl")
    fields = Column(JSON, nullable=False, default=list)


class Registration(Base):
    __tablename__ = "registrations"

    id = Column(Integer, primary_key=True, index=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    data = Column(JSON, nullable=False, default=dict)
    screenshot_filename = Column(String, nullable=False)