from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from datetime import datetime
import os, uuid, shutil
from app.database import get_db
from app import models, schemas
from app.auth import get_current_admin, get_optional_user

router = APIRouter(prefix="/products", tags=["Products"])

UPLOAD_DIR = "uploads"


def serialize_product(p):
    return {
        "id": p.id,
        "name": p.name,
        "slug": p.slug,
        "description": p.description,
        "price": p.price,
        "original_price": p.original_price,
        "stock": p.stock,
        "sold_count": p.sold_count,
        "image_url": p.image_url,
        "images": p.images,
        "brand": p.brand,
        "specs": p.specs,
        "is_active": p.is_active,
        "is_featured": p.is_featured,
        "category_id": p.category_id,
        "category": {
            "id": p.category.id,
            "name": p.category.name,
            "slug": p.category.slug,
            "description": p.category.description,
            "image_url": p.category.image_url,
            "created_at": p.category.created_at.isoformat() if p.category.created_at else None,
        } if p.category else None,
        "created_at": p.created_at.isoformat() if p.created_at else None,
        "updated_at": p.updated_at.isoformat() if p.updated_at else None,
    }


@router.get("")
def list_products(
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    category_slug: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: Optional[str] = "created_at",
    sort_order: Optional[str] = "desc",
    featured: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_optional_user)
):
    query = db.query(models.Product)

    if not current_user or current_user.role != models.UserRole.admin:
        query = query.filter(models.Product.is_active == True)

    if search:
        query = query.filter(
            or_(
                models.Product.name.ilike(f"%{search}%"),
                models.Product.description.ilike(f"%{search}%"),
                models.Product.brand.ilike(f"%{search}%")
            )
        )
    if category_id:
        query = query.filter(models.Product.category_id == category_id)
    if category_slug:
        cat = db.query(models.Category).filter(models.Category.slug == category_slug).first()
        if cat:
            query = query.filter(models.Product.category_id == cat.id)
    if brand:
        query = query.filter(models.Product.brand.ilike(f"%{brand}%"))
    if min_price is not None:
        query = query.filter(models.Product.price >= min_price)
    if max_price is not None:
        query = query.filter(models.Product.price <= max_price)
    if featured is not None:
        query = query.filter(models.Product.is_featured == featured)

    total = query.count()

    sort_col = getattr(models.Product, sort_by, models.Product.created_at)
    if sort_order == "asc":
        query = query.order_by(sort_col.asc())
    else:
        query = query.order_by(sort_col.desc())

    products = query.offset((page - 1) * limit).limit(limit).all()
    return {
        "items": [serialize_product(p) for p in products],
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit
    }


@router.get("/compare")
def compare_products(ids: str, db: Session = Depends(get_db)):
    """Get multiple products for comparison. ids = comma-separated product ids"""
    id_list = [int(x) for x in ids.split(",") if x.strip().isdigit()][:4]
    products = db.query(models.Product).filter(
        models.Product.id.in_(id_list),
        models.Product.is_active == True
    ).all()
    return [serialize_product(p) for p in products]


@router.get("/brands")
def get_brands(
    category_slug: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Product.brand).filter(
        models.Product.is_active == True,
        models.Product.brand.isnot(None)
    )
    if category_slug:
        cat = db.query(models.Category).filter(models.Category.slug == category_slug).first()
        if cat:
            query = query.filter(models.Product.category_id == cat.id)
    brands = [r[0] for r in query.distinct().all() if r[0]]
    return sorted(brands)


@router.get("/categories/all", response_model=List[schemas.CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).order_by(models.Category.name).all()


@router.post("/categories", response_model=schemas.CategoryOut)
def create_category(
    data: schemas.CategoryCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    existing = db.query(models.Category).filter(models.Category.slug == data.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")
    cat = models.Category(**data.dict())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.put("/categories/{category_id}", response_model=schemas.CategoryOut)
def update_category(
    category_id: int,
    data: schemas.CategoryUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    cat = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(cat, field, value)
    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    cat = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    # Set products in this category to no category
    db.query(models.Product).filter(models.Product.category_id == category_id).update({"category_id": None})
    db.delete(cat)
    db.commit()
    return {"message": "Category deleted"}


@router.post("/upload-image")
def upload_image(
    file: UploadFile = File(...),
    admin=Depends(get_current_admin)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)
    return {"url": f"/uploads/{filename}"}


@router.get("/slug/{slug}", response_model=schemas.ProductOut)
def get_product_by_slug(slug: str, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.slug == slug).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.get("/{product_id}", response_model=schemas.ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("", response_model=schemas.ProductOut)
def create_product(
    data: schemas.ProductCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    existing = db.query(models.Product).filter(models.Product.slug == data.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")
    product = models.Product(**data.dict())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.put("/{product_id}", response_model=schemas.ProductOut)
def update_product(
    product_id: int,
    data: schemas.ProductUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return {"message": "Product deleted"}
