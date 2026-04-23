"""
Settings endpoints.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import Settings
from schemas import SettingsSchema

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("", response_model=SettingsSchema)
def get_settings(db: Session = Depends(get_db)):
    """Get current settings (initial capital)."""
    settings = db.query(Settings).first()
    if not settings:
        # Create default settings
        settings = Settings(id=1, initial_capital=100000.0)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.put("", response_model=SettingsSchema)
def update_settings(settings_data: SettingsSchema, db: Session = Depends(get_db)):
    """Update settings (initial capital)."""
    settings = db.query(Settings).first()
    if not settings:
        settings = Settings(id=1, initial_capital=settings_data.initial_capital)
        db.add(settings)
    else:
        settings.initial_capital = settings_data.initial_capital

    db.commit()
    db.refresh(settings)
    return settings
