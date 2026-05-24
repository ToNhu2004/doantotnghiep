from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional, Literal
from app.database import get_db
from app import models, schemas
from app.auth import get_current_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats", response_model=schemas.RevenueStats)
def get_stats(
    group_by: Literal["day_of_week", "week_of_month", "month_of_year"] = Query("month_of_year"),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    month: Optional[int] = Query(None, ge=1, le=12),
    week: Optional[int] = Query(None, ge=1, le=5),
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    now = datetime.utcnow()
    selected_year = year or now.year
    selected_month = month or now.month

    if group_by == "day_of_week":
        month_start = datetime(selected_year, selected_month, 1)
        if selected_month == 12:
            next_month_start = datetime(selected_year + 1, 1, 1)
        else:
            next_month_start = datetime(selected_year, selected_month + 1, 1)
        total_days = (next_month_start - month_start).days
        max_weeks = max(1, (total_days + 6) // 7)
        selected_week = min(week or 1, max_weeks)
        period_start = month_start + timedelta(days=(selected_week - 1) * 7)
        period_end = period_start + timedelta(days=7)
    elif group_by == "week_of_month":
        period_start = datetime(selected_year, selected_month, 1)
        if selected_month == 12:
            period_end = datetime(selected_year + 1, 1, 1)
        else:
            period_end = datetime(selected_year, selected_month + 1, 1)
    else:
        period_start = datetime(selected_year, 1, 1)
        period_end = datetime(selected_year + 1, 1, 1)

    total_revenue = db.query(func.sum(models.Order.total_amount)).filter(
        models.Order.status.in_([models.OrderStatus.paid, models.OrderStatus.delivered]),
        models.Order.created_at >= period_start,
        models.Order.created_at < period_end
    ).scalar() or 0.0

    total_orders = db.query(models.Order).filter(
        models.Order.created_at >= period_start,
        models.Order.created_at < period_end
    ).count()

    total_users = db.query(models.User).filter(
        models.User.role == models.UserRole.user,
        models.User.created_at >= period_start,
        models.User.created_at < period_end
    ).count()

    # Always show active products across the whole system (not period-based)
    total_products = db.query(models.Product).filter(
        models.Product.is_active == True
    ).count()

    orders_by_status = {}
    for status in models.OrderStatus:
        count = db.query(models.Order).filter(
            models.Order.status == status,
            models.Order.created_at >= period_start,
            models.Order.created_at < period_end
        ).count()
        orders_by_status[status.value] = count

    revenue_by_month = []

    if group_by == "day_of_week":
        day_labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
        for i in range(7):
            start = period_start + timedelta(days=i)
            end = start + timedelta(days=1)
            rev = db.query(func.sum(models.Order.total_amount)).filter(
                models.Order.status.in_([models.OrderStatus.paid, models.OrderStatus.delivered]),
                models.Order.created_at >= start,
                models.Order.created_at < end,
            ).scalar() or 0.0
            revenue_by_month.append({
                "month": start.strftime("%Y-%m-%d"),
                "revenue": float(rev),
                "label": day_labels[i],
            })
    elif group_by == "week_of_month":
        month_start = datetime(selected_year, selected_month, 1)
        if selected_month == 12:
            next_month_start = datetime(selected_year + 1, 1, 1)
        else:
            next_month_start = datetime(selected_year, selected_month + 1, 1)

        total_days = (next_month_start - month_start).days
        total_weeks = (total_days + 6) // 7
        for w in range(total_weeks):
            start = month_start + timedelta(days=w * 7)
            end = min(month_start + timedelta(days=(w + 1) * 7), next_month_start)
            rev = db.query(func.sum(models.Order.total_amount)).filter(
                models.Order.status.in_([models.OrderStatus.paid, models.OrderStatus.delivered]),
                models.Order.created_at >= start,
                models.Order.created_at < end,
            ).scalar() or 0.0
            revenue_by_month.append({
                "month": f"{selected_year}-{selected_month:02d}-W{w + 1}",
                "revenue": float(rev),
                "label": f"Tuần {w + 1}",
            })
    else:
        for m in range(1, 13):
            start = datetime(selected_year, m, 1)
            if m == 12:
                end = datetime(selected_year + 1, 1, 1)
            else:
                end = datetime(selected_year, m + 1, 1)
            rev = db.query(func.sum(models.Order.total_amount)).filter(
                models.Order.status.in_([models.OrderStatus.paid, models.OrderStatus.delivered]),
                models.Order.created_at >= start,
                models.Order.created_at < end,
            ).scalar() or 0.0
            revenue_by_month.append({
                "month": f"{selected_year}-{m:02d}",
                "revenue": float(rev),
                "label": f"T{m}/{selected_year}",
            })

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
     .filter(models.Order.created_at >= period_start) \
     .filter(models.Order.created_at < period_end) \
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
        "group_by": group_by,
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
