from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas
from app.auth import get_current_admin

router = APIRouter(prefix="/banners", tags=["Banners"])


@router.get("", response_model=List[schemas.BannerOut])
def list_banners(db: Session = Depends(get_db)):
    return db.query(models.Banner).filter(
        models.Banner.is_active == True
    ).order_by(models.Banner.sort_order.asc()).all()


@router.get("/admin/all", response_model=List[schemas.BannerOut])
def list_all_banners(
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    return db.query(models.Banner).order_by(models.Banner.sort_order.asc()).all()


@router.post("", response_model=schemas.BannerOut)
def create_banner(
    data: schemas.BannerCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    banner = models.Banner(**data.dict())
    db.add(banner)
    db.commit()
    db.refresh(banner)
    return banner


@router.put("/{banner_id}", response_model=schemas.BannerOut)
def update_banner(
    banner_id: int,
    data: schemas.BannerCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    banner = db.query(models.Banner).filter(models.Banner.id == banner_id).first()
    if not banner:
        raise HTTPException(status_code=404, detail="Banner not found")
    for field, value in data.dict().items():
        setattr(banner, field, value)
    db.commit()
    db.refresh(banner)
    return banner


@router.delete("/{banner_id}")
def delete_banner(
    banner_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    banner = db.query(models.Banner).filter(models.Banner.id == banner_id).first()
    if not banner:
        raise HTTPException(status_code=404, detail="Banner not found")
    db.delete(banner)
    db.commit()
    return {"message": "Banner deleted"}
