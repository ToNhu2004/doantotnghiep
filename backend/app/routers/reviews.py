from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user, get_current_admin

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.get("")
def list_reviews(
    product_id: Optional[int] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    query = db.query(models.Review)
    if product_id:
        query = query.filter(models.Review.product_id == product_id)
    total = query.count()
    reviews = query.order_by(models.Review.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return {
        "items": [schemas.ReviewOut.model_validate(r) for r in reviews],
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }


@router.get("/product/{product_id}/stats")
def get_review_stats(product_id: int, db: Session = Depends(get_db)):
    reviews = db.query(models.Review).filter(models.Review.product_id == product_id).all()
    if not reviews:
        return {"avg_rating": 0, "total": 0, "distribution": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}}
    total = len(reviews)
    avg = sum(r.rating for r in reviews) / total
    distribution = {i: sum(1 for r in reviews if r.rating == i) for i in range(1, 6)}
    return {"avg_rating": round(avg, 1), "total": total, "distribution": distribution}


@router.post("", response_model=schemas.ReviewOut)
def create_review(
    data: schemas.ReviewCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check product exists
    product = db.query(models.Product).filter(models.Product.id == data.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Check if user already reviewed this product
    existing = db.query(models.Review).filter(
        models.Review.user_id == current_user.id,
        models.Review.product_id == data.product_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already reviewed this product")

    # Check if verified purchase
    is_verified = db.query(models.OrderItem).join(models.Order).filter(
        models.Order.user_id == current_user.id,
        models.OrderItem.product_id == data.product_id,
        models.Order.status == models.OrderStatus.delivered
    ).first() is not None

    review = models.Review(
        user_id=current_user.id,
        product_id=data.product_id,
        rating=data.rating,
        title=data.title,
        comment=data.comment,
        is_verified_purchase=is_verified
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


@router.put("/{review_id}", response_model=schemas.ReviewOut)
def update_review(
    review_id: int,
    data: schemas.ReviewUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    if review.user_id != current_user.id and current_user.role != models.UserRole.admin:
        raise HTTPException(status_code=403, detail="Access denied")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(review, field, value)
    db.commit()
    db.refresh(review)
    return review


@router.delete("/{review_id}")
def delete_review(
    review_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    if review.user_id != current_user.id and current_user.role != models.UserRole.admin:
        raise HTTPException(status_code=403, detail="Access denied")
    db.delete(review)
    db.commit()
    return {"message": "Review deleted"}
