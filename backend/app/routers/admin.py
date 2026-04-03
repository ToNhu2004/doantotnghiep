from fastapi import APIRouter, Depends, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import get_current_admin, get_current_user

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=schemas.RevenueStats)
def get_stats(
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    total_revenue = db.query(func.sum(models.Order.total_amount)).filter(
        models.Order.status == models.OrderStatus.paid
    ).scalar() or 0.0

    total_orders = db.query(models.Order).count()
    total_users = db.query(models.User).filter(models.User.role == models.UserRole.user).count()
    total_products = db.query(models.Product).filter(models.Product.is_active == True).count()

    # Orders by status
    orders_by_status = {}
    for status in models.OrderStatus:
        count = db.query(models.Order).filter(models.Order.status == status).count()
        orders_by_status[status.value] = count

    # Revenue by month (last 12 months)
    revenue_by_month = []
    from datetime import datetime, timedelta
    for i in range(11, -1, -1):
        d = datetime.utcnow().replace(day=1) - timedelta(days=i * 30)
        month = d.month
        year = d.year
        rev = db.query(func.sum(models.Order.total_amount)).filter(
            models.Order.status.in_([models.OrderStatus.paid, models.OrderStatus.delivered]),
            extract("month", models.Order.created_at) == month,
            extract("year", models.Order.created_at) == year
        ).scalar() or 0.0
        revenue_by_month.append({
            "month": f"{year}-{month:02d}",
            "revenue": float(rev),
            "label": f"T{month}/{year}"
        })

    # Top products
    top_products_raw = db.query(
        models.Product.id,
        models.Product.name,
        models.Product.price,
        models.Product.image_url,
        func.sum(models.OrderItem.quantity).label("total_sold"),
        func.sum(models.OrderItem.subtotal).label("total_revenue")
    ).join(models.OrderItem, models.OrderItem.product_id == models.Product.id) \
     .join(models.Order, models.Order.id == models.OrderItem.order_id) \
     .filter(models.Order.status != models.OrderStatus.cancelled) \
     .group_by(models.Product.id) \
     .order_by(func.sum(models.OrderItem.subtotal).desc()) \
     .limit(10).all()

    top_products = [
        {
            "id": p.id,
            "name": p.name,
            "price": p.price,
            "image_url": p.image_url,
            "total_sold": int(p.total_sold or 0),
            "total_revenue": float(p.total_revenue or 0)
        }
        for p in top_products_raw
    ]

    return {
        "total_revenue": float(total_revenue),
        "total_orders": total_orders,
        "total_users": total_users,
        "total_products": total_products,
        "orders_by_status": orders_by_status,
        "revenue_by_month": revenue_by_month,
        "top_products": top_products
    }


@router.get("/users")
def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    query = db.query(models.User)
    if search:
        query = query.filter(
            models.User.email.ilike(f"%{search}%") |
            models.User.username.ilike(f"%{search}%") |
            models.User.full_name.ilike(f"%{search}%")
        )
    total = query.count()
    users = query.order_by(models.User.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return jsonable_encoder({"items": [schemas.UserOut.model_validate(u) for u in users], "total": total, "page": page, "pages": (total + limit - 1) // limit})


@router.put("/users/{user_id}/toggle")
def toggle_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}", "is_active": user.is_active}


@router.put("/users/{user_id}/role")
def change_user_role(
    user_id: int,
    role: str,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    from fastapi import HTTPException
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if role not in [r.value for r in models.UserRole]:
        raise HTTPException(status_code=400, detail="Invalid role")
    user.role = role
    db.commit()
    return {"message": f"Role updated to {role}"}
