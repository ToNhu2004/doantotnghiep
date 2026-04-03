from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user, get_current_admin

router = APIRouter(prefix="/coupons", tags=["Coupons"])


def calc_discount(coupon: models.Coupon, order_amount: float) -> float:
    if order_amount < coupon.min_order_amount:
        return 0.0
    if coupon.type == models.CouponType.percent:
        discount = order_amount * coupon.value / 100
        if coupon.max_discount:
            discount = min(discount, coupon.max_discount)
        return round(discount, 0)
    else:
        return min(coupon.value, order_amount)


@router.post("/apply", response_model=schemas.CouponApplyResult)
def apply_coupon(
    data: schemas.CouponApply,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    coupon = db.query(models.Coupon).filter(
        models.Coupon.code == data.code.upper()
    ).first()

    if not coupon:
        return schemas.CouponApplyResult(valid=False, discount_amount=0, message="Mã giảm giá không tồn tại")

    if not coupon.is_active:
        return schemas.CouponApplyResult(valid=False, discount_amount=0, message="Mã giảm giá đã bị vô hiệu hóa")

    if coupon.expires_at and coupon.expires_at < datetime.utcnow():
        return schemas.CouponApplyResult(valid=False, discount_amount=0, message="Mã giảm giá đã hết hạn")

    if coupon.usage_limit and coupon.used_count >= coupon.usage_limit:
        return schemas.CouponApplyResult(valid=False, discount_amount=0, message="Mã giảm giá đã hết lượt sử dụng")

    if data.order_amount < coupon.min_order_amount:
        return schemas.CouponApplyResult(
            valid=False, discount_amount=0,
            message=f"Đơn hàng tối thiểu {coupon.min_order_amount:,.0f}₫ để sử dụng mã này"
        )

    discount = calc_discount(coupon, data.order_amount)
    desc = f"Giảm {coupon.value:.0f}%" if coupon.type == models.CouponType.percent else f"Giảm {coupon.value:,.0f}₫"
    return schemas.CouponApplyResult(
        valid=True,
        discount_amount=discount,
        message=f"Áp dụng thành công! {desc}",
        coupon=coupon
    )


# ==================== ADMIN ====================
@router.get("", response_model=List[schemas.CouponOut])
def list_coupons(
    page: int = Query(1, ge=1),
    limit: int = Query(20),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    return db.query(models.Coupon).order_by(models.Coupon.created_at.desc()).offset((page-1)*limit).limit(limit).all()


@router.post("", response_model=schemas.CouponOut)
def create_coupon(
    data: schemas.CouponCreate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    data.code = data.code.upper()
    existing = db.query(models.Coupon).filter(models.Coupon.code == data.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Coupon code already exists")
    coupon = models.Coupon(**data.dict())
    db.add(coupon)
    db.commit()
    db.refresh(coupon)
    return coupon


@router.put("/{coupon_id}", response_model=schemas.CouponOut)
def update_coupon(
    coupon_id: int,
    data: schemas.CouponUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    coupon = db.query(models.Coupon).filter(models.Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    for field, value in data.dict(exclude_unset=True).items():
        setattr(coupon, field, value)
    db.commit()
    db.refresh(coupon)
    return coupon


@router.delete("/{coupon_id}")
def delete_coupon(
    coupon_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    coupon = db.query(models.Coupon).filter(models.Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    db.delete(coupon)
    db.commit()
    return {"message": "Coupon deleted"}
